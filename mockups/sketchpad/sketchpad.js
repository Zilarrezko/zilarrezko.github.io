//
// sketchpad -- the page is the tube: vector font, beam-drawn views, light pen, truss, knobs, sketch
//

"use strict";

// a single-stroke font on a 4 x 6 grid: each stroke is a run of x y digit pairs
const GLYPHS = {
   A: "062046 1333",
   B: "06003041423303 3344453606",
   C: "4130100105163645",
   D: "06003041453606",
   E: "40000646 0333",
   F: "400006 0333",
   G: "41301001051636454323",
   H: "0006 4046 0343",
   I: "1030 2026 1636",
   J: "4045361605",
   K: "0006 4004 2246",
   L: "000646",
   M: "0600234046",
   N: "06004640",
   O: "100105163645413010",
   P: "06003041423303",
   Q: "100105163645413010 2446",
   R: "06003041423303 2346",
   S: "413010010213334445361605",
   T: "0040 2026",
   U: "000516364540",
   V: "002640",
   W: "0016233640",
   X: "0046 4006",
   Y: "002340 2326",
   Z: "00400646",
   0: "100105163645413010 4105",
   1: "112026 1636",
   2: "01103041420646",
   3: "01103041423313 334445361605",
   4: "36300444",
   5: "400003334445361605",
   6: "30100105163645443303",
   7: "004016",
   8: "133342413010010213 1304051636454433",
   9: "43130201103041453616",
   "-": "1333",
   ".": "2526"
};
const SVG = "http://www.w3.org/2000/svg";
const REDUCED = matchMedia( "( prefers-reduced-motion: reduce )" ).matches;
const SNAP = 30;
const DECAY_MS = 350;

// x, y, kind: 0 free, 1 constrained to its chord, 2 fixed support
const NODES = [
   [ 30, 30, 0 ], [ 150, 30, 0 ], [ 270, 30, 0 ], [ 390, 30, 0 ],
   [ 30, 130, 2 ], [ 150, 130, 1 ], [ 270, 130, 1 ], [ 390, 130, 2 ]
];

// node a, node b, where along the bar its label sits, label offset x y, force at rest
const BARS = [
   [ 0, 1, 0.5, 0, -9, 5092 ], [ 1, 2, 0.5, 0, -9, 5861 ], [ 2, 3, 0.5, 0, -9, 3831 ],
   [ 4, 5, 0.5, 0, 11, 1859 ], [ 5, 6, 0.5, 0, 11, -2404 ], [ 6, 7, 0.5, 0, 11, -1011 ],
   [ 0, 4, 0.5, 22, 0, -668 ], [ 1, 5, 0.5, 22, 0, -434 ], [ 2, 6, 0.5, 22, 0, 1289 ], [ 3, 7, 0.5, 22, 0, -5020 ],
   [ 0, 5, 0.22, 0, 0, 2470 ], [ 4, 1, 0.22, 0, 0, -2541 ], [ 1, 6, 0.22, 0, 0, -1036 ],
   [ 5, 2, 0.22, 0, 0, 2327 ], [ 2, 7, 0.22, 0, 0, 1785 ], [ 6, 3, 0.22, 0, 0, -1520 ]
];
const REST = BARS.map( b => Math.hypot( NODES[ b[ 1 ] ][ 0 ] - NODES[ b[ 0 ] ][ 0 ], NODES[ b[ 1 ] ][ 1 ] - NODES[ b[ 0 ] ][ 1 ] ) );

const MASTER = "M-20 -12H20V12H-20Z M-20 -4H-14V4H-20 M-12 -12V-18M0 -12V-18M12 -12V-18M-12 12V18M0 12V18M12 12V18";

// x, y, rotate, scale, label: every project is an instance of the one master symbol
const INSTANCES = [
   [ 45, 50, 0, 1, "MASTER" ], [ 140, 50, 0, 1.5, "P2601" ], [ 240, 50, -18, 1, "RIDDICK" ],
   [ 320, 50, 90, 0.75, "TT" ], [ 395, 50, 12, 1.15, "ASCII" ]
];

const views = {};
const knob_v = [ 0.25, 0.5, 0.5, 0.5 ];
const root = document.documentElement;
const chrome = document.querySelector( ".chrome" );
const cross = document.getElementById( "cross" );
const dot = document.getElementById( "dot" );
const aim_box = document.getElementById( "aim" );
const truss = document.getElementById( "truss" );
const instances = document.getElementById( "instances" );
const regs = document.getElementById( "regs" );
const status_line = document.getElementById( "status" );
const sketch_lines = document.getElementById( "sketch-lines" );
const sketch_pending = document.getElementById( "sketch-pending" );
const dials = document.querySelectorAll( ".dial" );
const bar_lines = BARS.map( () => Svg( truss, "path", { class: "v", pathLength: 1 } ) );
const bar_labels = BARS.map( () => Svg( truss, "path", { class: "v", pathLength: 1 } ) );
const bits = [];
const sketches = {}; // per view: the path of the lines drawn with the pen, and the x, y of every end
let current = document.getElementById( "v-home" );
let aim_link = null;
let aim_node = -1;
let drag = -1;
let pen_x = 0;
let pen_y = 0;
let line_from = null;
let last_move = null;


function Vec_Path( str, x, y, h ) {
   const u = h/6;
   let d = "";

   for ( let i = 0; i < str.length; i += 1 ) {
      for ( const stroke of ( GLYPHS[ str[ i ] ] || "" ).split( " " ) ) {
         for ( let j = 0; j < stroke.length; j += 2 ) {
            d += ( j == 0 ? "M" : "L" ) + ( x + ( i*6 + +stroke[ j ] )*u ) + " " + ( y + +stroke[ j + 1 ]*u );
         }
      }
   }
   return d;
}


function Vec_Label( str, cx, cy, h ) {
   return Vec_Path( str, cx - ( str.length*6 - 2 )*h/12, cy - h/2, h );
}


function Svg( parent, tag, attrs ) {
   const el = document.createElementNS( SVG, tag );

   for ( const k in attrs ) {
      el.setAttribute( k, attrs[ k ] );
   }
   parent.appendChild( el );
   return el;
}


function Draw( el ) {
   const items = el.querySelectorAll( ".v, :scope > :is( p, pre, ul, ol, table, dl )" );
   const step = Math.min( 40, 1400/items.length );

   items.forEach( ( it, i ) => it.style.setProperty( "--d", Math.round( i*step ) + "ms" ) );
   el.classList.remove( "draw", "decay" );
   // reading layout here restarts the animations; it happens once per view change
   el.offsetWidth;
   el.classList.add( "draw" );
   // a drawn view returns to plain styles, so nothing depends on an animation's end state
   clearTimeout( el.draw_timer );
   el.draw_timer = setTimeout( () => el.classList.remove( "draw" ), items.length*step + 500 );
}


function Status() {
   const str = `VIEW ${ current.id.slice( 2 ) }  SCALE ${ ( 0.5 + 2*knob_v[ 0 ] ).toFixed( 2 ) }  ROT ${ Math.round( ( knob_v[ 1 ] - 0.5 )*360 ) }`.toUpperCase();

   status_line.setAttribute( "viewBox", `-1 -1 ${ str.length*6 } 8` );
   status_line.firstElementChild.setAttribute( "d", Vec_Path( str, 0, 0, 6 ) );
}


function Show() {
   const next = views[ location.hash.slice( 1 ) ] || views.home;
   const old = current;

   current = next;
   old.classList.remove( "draw" );
   old.classList.add( "decay" );
   // the old picture decays to black before the beam draws the new one
   setTimeout( () => {
      old.classList.remove( "decay" );
      old.hidden = true;
      next.hidden = false;
      Draw( next );
      scrollTo( 0, 0 );
      sketch_lines.setAttribute( "d", sketches[ next.id ].d );
      // the pen sits still while the picture changes under it, so its aim has to be found again
      if ( last_move ) {
         Pen_Move( last_move );
      }
   }, REDUCED ? 0 : DECAY_MS );
   for ( const a of chrome.querySelectorAll( "a" ) ) {
      if ( a.getAttribute( "href" ) == "#" + next.id.slice( 2 ) ) {
         a.setAttribute( "aria-current", "page" );
      }
      else {
         a.removeAttribute( "aria-current" );
      }
   }
   Status();
}


function Truss_Update() {
   BARS.forEach( ( b, i ) => {
      const p = NODES[ b[ 0 ] ];
      const q = NODES[ b[ 1 ] ];
      const force = String( Math.round( b[ 5 ]*Math.hypot( q[ 0 ] - p[ 0 ], q[ 1 ] - p[ 1 ] )/REST[ i ] ) );

      bar_lines[ i ].setAttribute( "d", "M" + p[ 0 ] + " " + p[ 1 ] + "L" + q[ 0 ] + " " + q[ 1 ] );
      bar_labels[ i ].setAttribute( "d", Vec_Label( force, p[ 0 ] + ( q[ 0 ] - p[ 0 ] )*b[ 2 ] + b[ 3 ], p[ 1 ] + ( q[ 1 ] - p[ 1 ] )*b[ 2 ] + b[ 4 ], 8 ) );
   } );
}


function Knob_Set( i, v ) {
   knob_v[ i ] = Math.min( 1, Math.max( 0, v ) );

   const s = 0.5 + 2*knob_v[ 0 ];
   const a = ( knob_v[ 1 ] - 0.5 )*360;

   for ( const g of document.querySelectorAll( ".world" ) ) {
      const vb = g.ownerSVGElement.viewBox.baseVal;
      const cx = vb.width/2;
      const cy = vb.height/2;

      g.setAttribute( "transform", `translate( ${ cx + ( knob_v[ 2 ] - 0.5 )*vb.width } ${ cy + ( knob_v[ 3 ] - 0.5 )*vb.height } ) rotate( ${ a } ) scale( ${ s } ) translate( ${ -cx } ${ -cy } )` );
      // a vector display draws one beam width at any zoom
      g.style.strokeWidth = 1.1/s;
   }
   dials[ i ].style.setProperty( "--a", ( knob_v[ i ] - 0.5 )*270 + "deg" );
   dials[ i ].setAttribute( "aria-valuenow", Math.round( knob_v[ i ]*100 ) );
   Status();
}


function Pen_Move( e ) {
   let best = SNAP;
   let x = e.clientX;
   let y = e.clientY;
   let box = "";
   let size = 1;

   last_move = e;
   aim_link = null;
   aim_node = -1;
   // a finger has no hover, and a remembered aim would turn the next tap into a jump
   root.classList.toggle( "pen-on", e.pointerType != "touch" );
   if ( e.pointerType == "touch" ) {
      return;
   }
   if ( drag >= 0 ) {
      const p = new DOMPoint( e.clientX, e.clientY ).matrixTransform( truss.getScreenCTM().inverse() );

      NODES[ drag ][ 0 ] = p.x;
      if ( NODES[ drag ][ 2 ] == 0 ) {
         NODES[ drag ][ 1 ] = p.y;
      }
      Truss_Update();
   }
   for ( const a of document.querySelectorAll( ".chrome :is( a, button, .dial ), .view:not( [hidden], .decay ) a" ) ) {
      // a wrapped link has a rect per line; the pen aims at the nearest line of it
      for ( const b of a.getClientRects() ) {
         const d = Math.hypot( Math.max( b.left - e.clientX, 0, e.clientX - b.right ), Math.max( b.top - e.clientY, 0, e.clientY - b.bottom ) );

         if ( d < best ) {
            const x0 = b.left - 4;
            const y0 = b.top - 2;
            const x1 = b.right + 4;
            const y1 = b.bottom + 2;

            best = d;
            aim_link = a;
            // the pen locks onto the link's left end, small, so the cross never sits on its text
            x = x0 - 8;
            y = ( y0 + y1 )/2;
            size = 0.5;
            box = `M${ x0 + 6 } ${ y0 }H${ x0 }V${ y1 }H${ x0 + 6 }M${ x1 - 6 } ${ y0 }H${ x1 }V${ y1 }H${ x1 - 6 }`;
         }
      }
   }
   if ( !views.home.hidden ) {
      const m = truss.getScreenCTM();

      NODES.forEach( ( n, i ) => {
         const p = new DOMPoint( n[ 0 ], n[ 1 ] ).matrixTransform( m );
         const d = Math.hypot( p.x - e.clientX, p.y - e.clientY );

         if ( n[ 2 ] < 2 && d < best ) {
            best = d;
            aim_link = null;
            aim_node = i;
            x = p.x;
            y = p.y;
            box = "";
            size = 1;
         }
      } );
   }
   for ( const p of sketches[ current.id ].ends ) {
      const d = Math.hypot( p[ 0 ] - scrollX - e.clientX, p[ 1 ] - scrollY - e.clientY );

      if ( d < best ) {
         best = d;
         aim_link = null;
         aim_node = -1;
         x = p[ 0 ] - scrollX;
         y = p[ 1 ] - scrollY;
         box = "";
         size = 1;
      }
   }
   pen_x = x + scrollX;
   pen_y = y + scrollY;
   if ( line_from ) {
      sketch_pending.setAttribute( "d", `M${ line_from[ 0 ] } ${ line_from[ 1 ] }L${ pen_x } ${ pen_y }` );
   }
   cross.setAttribute( "transform", `translate( ${ x } ${ y } ) scale( ${ size } )` );
   dot.style.visibility = best < SNAP ? "visible" : "hidden";
   aim_box.setAttribute( "d", box );
   bits.forEach( ( c, i ) => {
      c.classList.toggle( "on", ( ( Math.round( i < 10 ? x : y ) >> ( 9 - i%10 ) ) & 1 ) == 1 );
   } );
}


for ( const v of document.querySelectorAll( ".view" ) ) {
   views[ v.id.slice( 2 ) ] = v;
   sketches[ v.id ] = { d: "", ends: [] };
}

for ( const h of document.querySelectorAll( ".view h1, .view h2, .stroke" ) ) {
   const text = h.textContent;
   const g = document.createElementNS( SVG, "svg" );

   h.replaceChildren( Object.assign( document.createElement( "span" ), { className: "vh", textContent: text } ), g );
   g.setAttribute( "class", "g" );
   g.setAttribute( "viewBox", `-1 -1 ${ text.length*6 } 8` );
   g.setAttribute( "aria-hidden", "true" );
   for ( let i = 0; i < text.length; i += 1 ) {
      Svg( g, "path", { class: "v", pathLength: 1, d: Vec_Path( text[ i ].toUpperCase(), i*6, 0, 6 ) } );
   }
}

for ( const h of document.querySelectorAll( ".view h1" ) ) {
   Svg( Svg( h, "svg", { class: "rule", "aria-hidden": "true" } ), "line", { class: "v", pathLength: 1, x1: 0, y1: 2, x2: "100%", y2: 2 } );
}

// a light button is a traced box with a lamp; the lamp lights for the current page
for ( const k of document.querySelectorAll( ".keys a, .keys button" ) ) {
   const lamp = Svg( k, "svg", { class: "lamp", viewBox: "-4 -4 8 8", "aria-hidden": "true" } );

   k.prepend( lamp );
   Svg( lamp, "circle", { class: "v", pathLength: 1, r: 3 } );
   Svg( Svg( k, "svg", { class: "box", "aria-hidden": "true" } ), "rect", { class: "v", pathLength: 1, width: "100%", height: "100%" } );
}

// the knob's scale: eleven ticks over 270 degrees, and a pointer the value turns
for ( const d of dials ) {
   const g = Svg( d, "svg", { viewBox: "-25 -25 50 50", "aria-hidden": "true" } );
   let ticks = "";

   for ( let i = 0; i <= 10; i += 1 ) {
      const a = ( -135 + i*27 )*Math.PI/180;

      ticks += `M${ 19*Math.sin( a ) } ${ -19*Math.cos( a ) }L${ 23*Math.sin( a ) } ${ -23*Math.cos( a ) }`;
   }
   Svg( g, "circle", { class: "v", pathLength: 1, r: 15 } );
   Svg( g, "path", { class: "v", pathLength: 1, d: ticks } );
   Svg( Svg( g, "g", { class: "ptr" } ), "path", { class: "v", pathLength: 1, d: "M0 -4V-12" } );
}

for ( let r = 0; r < 2; r += 1 ) {
   Svg( regs, "path", { class: "v", pathLength: 1, d: Vec_Path( r == 0 ? "PEN X" : "PEN Y", 0, r*12, 6 ) } );
   for ( let i = 0; i < 10; i += 1 ) {
      bits.push( Svg( regs, "circle", { class: "v", pathLength: 1, cx: 40 + i*9, cy: r*12 + 3, r: 2.6 } ) );
   }
}

for ( const row of document.querySelectorAll( ".codes tbody tr" ) ) {
   Svg( Svg( row.insertCell(), "svg", { class: "g", viewBox: "-1 -1 6 8", "aria-hidden": "true" } ), "path", { class: "v", pathLength: 1, d: Vec_Path( row.cells[ 2 ].textContent, 0, 0, 6 ) } );
}

for ( const n of [ NODES[ 4 ], NODES[ 7 ] ] ) {
   Svg( truss, "path", { class: "v", pathLength: 1, d: `M${ n[ 0 ] } ${ n[ 1 ] }l-9 13h18zM${ n[ 0 ] - 14 } ${ n[ 1 ] + 17 }h28` } );
}
Truss_Update();

for ( const n of INSTANCES ) {
   Svg( instances, "path", { class: "v", pathLength: 1, d: MASTER, transform: `translate( ${ n[ 0 ] } ${ n[ 1 ] } ) rotate( ${ n[ 2 ] } ) scale( ${ n[ 3 ] } )` } );
   Svg( instances, "path", { class: "v", pathLength: 1, d: Vec_Label( n[ 4 ], n[ 0 ], 100, 8 ) } );
}

dials.forEach( ( d, i ) => {
   let y0 = 0;
   let v0 = 0;

   d.setAttribute( "aria-valuemin", 0 );
   d.setAttribute( "aria-valuemax", 100 );
   d.addEventListener( "pointerdown", e => {
      d.setPointerCapture( e.pointerId );
      y0 = e.clientY;
      v0 = knob_v[ i ];
   } );
   d.addEventListener( "pointermove", e => {
      if ( d.hasPointerCapture( e.pointerId ) ) {
         Knob_Set( i, v0 + ( y0 - e.clientY )/200 );
      }
   } );
   d.addEventListener( "wheel", e => {
      e.preventDefault();
      Knob_Set( i, knob_v[ i ] - e.deltaY/2000 );
   }, { passive: false } );
   d.addEventListener( "keydown", e => {
      const step = { ArrowUp: 0.02, ArrowRight: 0.02, ArrowDown: -0.02, ArrowLeft: -0.02 }[ e.key ];

      if ( step ) {
         e.preventDefault();
         Knob_Set( i, knob_v[ i ] + step );
      }
   } );
   Knob_Set( i, knob_v[ i ] );
} );

addEventListener( "pointermove", Pen_Move );
// the sheet scrolls under a still pen, so its aim has to be found again
addEventListener( "scroll", () => {
   if ( last_move ) {
      Pen_Move( last_move );
   }
} );
document.addEventListener( "pointerout", e => {
   if ( !e.relatedTarget ) {
      root.classList.remove( "pen-on" );
   }
} );
addEventListener( "pointerdown", e => {
   if ( e.pointerType == "touch" || e.button != 0 ) {
      return;
   }
   if ( aim_node >= 0 ) {
      drag = aim_node;
   }
   // bare screen, not text and not a control: the pen starts a line
   else if ( !aim_link && e.target.matches( "html, body, .views, .view" ) ) {
      line_from = [ pen_x, pen_y ];
      root.classList.add( "drawing" );
   }
   else {
      return;
   }
   document.body.setPointerCapture( e.pointerId );
   e.preventDefault();
} );
addEventListener( "pointerup", () => {
   if ( line_from && Math.hypot( pen_x - line_from[ 0 ], pen_y - line_from[ 1 ] ) > 3 ) {
      const s = sketches[ current.id ];

      s.ends.push( line_from, [ pen_x, pen_y ] );
      s.d += `M${ line_from[ 0 ] } ${ line_from[ 1 ] }L${ pen_x } ${ pen_y }`;
      sketch_lines.setAttribute( "d", s.d );
      // the stroke ended on bare screen; the click that follows must not chase a link the pen passed
      aim_link = null;
   }
   sketch_pending.setAttribute( "d", "" );
   root.classList.remove( "drawing" );
   line_from = null;
   drag = -1;
} );
// the pen aims at a link it is merely near; a click there follows the aim, as sketchpad's pen did
addEventListener( "click", e => {
   if ( aim_link && !e.target.closest( "a, button, .dial" ) && getSelection().isCollapsed ) {
      aim_link.click();
   }
} );
document.getElementById( "redraw" ).addEventListener( "click", () => Draw( current ) );
document.getElementById( "erase" ).addEventListener( "click", () => {
   sketches[ current.id ] = { d: "", ends: [] };
   sketch_lines.setAttribute( "d", "" );
} );
addEventListener( "hashchange", Show );
Draw( chrome );
Show();
