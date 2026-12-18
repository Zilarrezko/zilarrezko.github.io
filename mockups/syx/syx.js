//
// syx -- pixel icons, the town map, window routing and the tech tree
//

const PALETTE = {
   k: "#14110e",
   w: "#e6dcc4",
   g: "#9c988f",
   d: "#33312e",
   b: "#7a4a2a",
   B: "#c48d55",
   y: "#e2b343",
   r: "#b9443a",
   u: "#4b78c2",
   t: "#55b8aa",
   G: "#6cc24a"
};

const ICONS = {
   house: [
      "................",
      ".......kk.......",
      "......krrk......",
      ".....krrrrk.....",
      "....krrrrrrk....",
      "...krrrrrrrrk...",
      "..krrrrrrrrrrk..",
      ".kkkkkkkkkkkkkk.",
      "..kBBBBBBBBBBk..",
      "..kBuuBBBBuuBk..",
      "..kBuuBkkBuuBk..",
      "..kBBBkbbkBBBk..",
      "..kBBBkbbkBBBk..",
      "..kBBBkbbkBBBk..",
      ".kkkkkkkkkkkkkk.",
      "................"
   ],
   person: [
      "................",
      "......kkkk......",
      ".....kbbbbk.....",
      "....kbbbbbbk....",
      "....kBBBBBBk....",
      "....kBkBBkBk....",
      "....kBBBBBBk....",
      ".....kBBBBk.....",
      "......kBBk......",
      "...kkkkkkkkkk...",
      "..kuuuuuuuuuuk..",
      ".kuuuuuuuuuuuuk.",
      ".kuuuuuuuuuuuuk.",
      ".kuuuuuuuuuuuuk.",
      ".kkkkkkkkkkkkkk.",
      "................"
   ],
   gear: [
      "................",
      "......kkkk......",
      "..kk..kggk..kk..",
      ".kggkkggggkkggk.",
      ".kggggggggggggk.",
      "..kgggkkkkgggk..",
      ".kgggk....kgggk.",
      "kgggk......kgggk",
      "kgggk......kgggk",
      ".kgggk....kgggk.",
      "..kgggkkkkgggk..",
      ".kggggggggggggk.",
      ".kggkkggggkkggk.",
      "..kk..kggk..kk..",
      "......kkkk......",
      "................"
   ],
   quill: [
      ".............kk.",
      "............kwwk",
      "...........kwwgk",
      "..........kwwgk.",
      ".........kwwgk..",
      "........kwwgk...",
      ".......kwwgk....",
      "......kwwgk.....",
      ".....kwwgk......",
      "....kwwgk.......",
      "....kwgk........",
      "...kyyk.........",
      "...kyk..........",
      "..kyk...........",
      "..kk............",
      "................"
   ],
   grid: [
      "................",
      "................",
      ".kkkkkkkkkkkkkk.",
      ".kyyyyyyyyyyyyk.",
      ".kkkkkkkkkkkkkk.",
      ".kwwwkwwwwkwwwk.",
      ".kwwwkwwwwkwwwk.",
      ".kkkkkkkkkkkkkk.",
      ".kwwwkwwwwkwwwk.",
      ".kwwwkwwwwkwwwk.",
      ".kkkkkkkkkkkkkk.",
      ".kwwwkwwwwkwwwk.",
      ".kwwwkwwwwkwwwk.",
      ".kkkkkkkkkkkkkk.",
      "................",
      "................"
   ],
   monitor: [
      "................",
      "................",
      ".kkkkkkkkkkkkkk.",
      ".kddddddddddddk.",
      ".kdttttdddddddk.",
      ".kdddyyyyyddddk.",
      ".kdddttdddddddk.",
      ".kdrrrrdddddddk.",
      ".kddddddddddddk.",
      ".kkkkkkkkkkkkkk.",
      "......kggk......",
      "......kggk......",
      "....kkkkkkkk....",
      "....kggggggk....",
      "....kkkkkkkk....",
      "................"
   ],
   stopwatch: [
      "................",
      "......kkkk......",
      "......krrk......",
      ".......kk.......",
      ".....kkkkkk.....",
      "...kkwwwwwwkk...",
      "..kwwwwkwwwwwk..",
      ".kwwwwwkwwwwwwk.",
      ".kwwwwwkwwwwwwk.",
      ".kwwwwwkkkkwwwk.",
      ".kwwwwwwwwwwwwk.",
      ".kwwwwwwwwwwwwk.",
      "..kwwwwwwwwwwk..",
      "...kkwwwwwwkk...",
      ".....kkkkkk.....",
      "................"
   ],
   terminal: [
      "................",
      "................",
      ".kkkkkkkkkkkkkk.",
      ".kggggggggggggk.",
      ".kkkkkkkkkkkkkk.",
      ".kddddddddddddk.",
      ".kdGddddddddddk.",
      ".kddGdddddddddk.",
      ".kdddGddddddddk.",
      ".kddGdddddddddk.",
      ".kdGdddGGGGdddk.",
      ".kddddddddddddk.",
      ".kddddddddddddk.",
      ".kkkkkkkkkkkkkk.",
      "................",
      "................"
   ],
   hourglass: [
      "..kkkkkkkkkkkk..",
      "..kbbbbbbbbbbk..",
      "..kkkkkkkkkkkk..",
      "...kwwwwwwwwk...",
      "...kwyyyyyywk...",
      "....kwyyyywk....",
      ".....kwyywk.....",
      "......kyyk......",
      "......kyyk......",
      ".....kwyywk.....",
      "....kwwyywwk....",
      "...kwyyyyyywk...",
      "...kyyyyyyyyk...",
      "..kkkkkkkkkkkk..",
      "..kbbbbbbbbbbk..",
      "..kkkkkkkkkkkk.."
   ],
   hammer: [
      "................",
      "...kkkkkkk......",
      "..kgggggggkk....",
      "..kgggggggggk...",
      "..kdddddddddk...",
      "...kkkkbbkkk....",
      "......kbbk......",
      "......kbbk......",
      "......kbbk......",
      "......kbbk......",
      "......kbbk......",
      "......kbbk......",
      "......kBbk......",
      "......kBbk......",
      "......kkkk......",
      "................"
   ],
   x: [
      "w.....w",
      ".w...w.",
      "..w.w..",
      "...w...",
      "..w.w..",
      ".w...w.",
      "w.....w"
   ]
};

// one css pixel of map is MAP_SCALE screen pixels; a tile is MAP_TILE map pixels
const MAP_SCALE = 4;
const MAP_TILE = 8;

// must match .tree in syx.css: 44px tiles on a 20px gap
const TREE_TILE = 44;
const TREE_STEP = 64;

let map_seed;


function Icon_Url( rows ) {
   let canvas, ctx, x, y, ch;

   canvas = document.createElement( "canvas" );
   canvas.width = rows[ 0 ].length;
   canvas.height = rows.length;
   ctx = canvas.getContext( "2d" );
   for ( y = 0; y < rows.length; y++ ) {
      console.assert( rows[ y ].length == canvas.width, "icon row " + y + " is " + rows[ y ].length + " wide" );
      for ( x = 0; x < canvas.width; x++ ) {
         ch = rows[ y ][ x ];
         if ( ch != "." ) {
            ctx.fillStyle = PALETTE[ ch ];
            ctx.fillRect( x, y, 1, 1 );
         }
      }
   }
   return "url( " + canvas.toDataURL() + " )";
}


function Rand( n ) {
   map_seed = map_seed*16807%2147483647;
   return map_seed%n;
}


function Map_Draw() {
   let canvas, ctx, w, h, i, j, x, y, rw, rh;

   canvas = document.getElementById( "map" );
   w = Math.ceil( innerWidth/MAP_SCALE );
   h = Math.ceil( innerHeight/MAP_SCALE );
   canvas.width = w;
   canvas.height = h;
   ctx = canvas.getContext( "2d" );
   // a fixed seed keeps the town where it was across resizes
   map_seed = 2601;

   ctx.fillStyle = "#2b6862";
   ctx.fillRect( 0, 0, w, h );
   ctx.fillStyle = "#245a54";
   for ( x = 0; x < w; x += MAP_TILE ) {
      ctx.fillRect( x, 0, 1, h );
   }
   for ( y = 0; y < h; y += MAP_TILE ) {
      ctx.fillRect( 0, y, w, 1 );
   }
   ctx.fillStyle = "#337870";
   for ( i = 0; i < w*h/24; i++ ) {
      ctx.fillRect( Rand( w ), Rand( h ), 1, 1 );
   }

   for ( i = 0; i < w*h/2600; i++ ) {
      x = Rand( w/MAP_TILE )*MAP_TILE;
      y = Rand( h/MAP_TILE )*MAP_TILE;
      rw = ( 2 + Rand( 5 ) )*MAP_TILE;
      rh = ( 2 + Rand( 4 ) )*MAP_TILE;
      ctx.fillStyle = "#1f4b46";
      ctx.fillRect( x, y, rw, rh );
      ctx.fillStyle = "#2a1711";
      ctx.fillRect( x, y, rw, 3 );
      ctx.fillRect( x, y + rh - 3, rw, 3 );
      ctx.fillRect( x, y, 3, rh );
      ctx.fillRect( x + rw - 3, y, 3, rh );
      ctx.fillStyle = "#8c4a2b";
      for ( j = 1; j < rw - 1; j += 3 ) {
         ctx.fillRect( x + j, y + 1, 1, 1 );
         ctx.fillRect( x + j, y + rh - 2, 1, 1 );
      }
      for ( j = 1; j < rh - 1; j += 3 ) {
         ctx.fillRect( x + 1, y + j, 1, 1 );
         ctx.fillRect( x + rw - 2, y + j, 1, 1 );
      }
      switch ( Rand( 3 ) ) {
      case 0:
         ctx.fillStyle = "#b8963e";
         for ( j = y + 6; j < y + rh - 6; j += 3 ) {
            ctx.fillRect( x + 6, j, rw - 12, 1 );
         }
         break;
      case 1:
         ctx.fillStyle = "#a8582f";
         for ( j = 0; j < rw*rh/40; j++ ) {
            ctx.fillRect( x + 5 + Rand( rw - 11 ), y + 5 + Rand( rh - 11 ), 2, 2 );
         }
         break;
      case 2:
         ctx.fillStyle = "#c9b48a";
         ctx.fillRect( x + 3, y + 3, rw - 6, 2 );
         break;
      }
   }

   // bushes grow in clumps, as in the reference, not as an even sprinkle
   for ( i = 0; i < w*h/9000; i++ ) {
      rw = Rand( w );
      rh = Rand( h );
      for ( j = 0; j < 4 + Rand( 12 ); j++ ) {
         x = rw + Rand( 30 ) - 15;
         y = rh + Rand( 24 ) - 12;
         ctx.fillStyle = "#24561f";
         ctx.fillRect( x, y, 4, 3 );
         ctx.fillRect( x + 1, y - 1, 2, 5 );
         ctx.fillStyle = "#4f9238";
         ctx.fillRect( x + 1, y, 2, 1 );
      }
   }
}


function Route() {
   let view, win, nav, w, a, here;

   view = location.hash.slice( 1 ) || "home";
   win = document.getElementById( "v-" + view );
   nav = win ? win.dataset.nav || view : "";
   for ( w of document.querySelectorAll( ".win" ) ) {
      w.hidden = w != win;
   }
   for ( a of document.querySelectorAll( ".nav a, .minimap a" ) ) {
      here = a.hash == "#" + view || a.hash == "#" + nav;
      a.toggleAttribute( "aria-current", here );
   }
   if ( win ) {
      win.querySelector( ".win-body" ).scrollTop = 0;
   }
}


function Dossier_Show( tile ) {
   let pd;

   for ( pd of document.querySelectorAll( ".pd" ) ) {
      pd.hidden = pd.id != "pd-" + tile.dataset.p;
   }
}


function Tile_Select( tile ) {
   let t;

   for ( t of document.querySelectorAll( ".tree .tile" ) ) {
      t.setAttribute( "aria-pressed", t == tile );
   }
   Dossier_Show( tile );
}


function Syx_Init() {
   let urls, name, el, tree, tile, parent, d, px, py, cx, cy, tiles;

   urls = {};
   for ( name in ICONS ) {
      urls[ name ] = Icon_Url( ICONS[ name ] );
   }
   for ( el of document.querySelectorAll( "[data-icon]" ) ) {
      el.style.backgroundImage = urls[ el.dataset.icon ];
   }

   for ( tree of document.querySelectorAll( ".tree" ) ) {
      d = "";
      for ( tile of tree.querySelectorAll( "[data-parent]" ) ) {
         parent = tree.querySelector( "[data-p='" + tile.dataset.parent + "']" );
         px = ( parent.style.getPropertyValue( "--c" ) - 1 )*TREE_STEP + TREE_TILE/2;
         py = ( parent.style.getPropertyValue( "--r" ) - 1 )*TREE_STEP + TREE_TILE;
         cx = ( tile.style.getPropertyValue( "--c" ) - 1 )*TREE_STEP + TREE_TILE/2;
         cy = ( tile.style.getPropertyValue( "--r" ) - 1 )*TREE_STEP;
         d += "M" + px + " " + py + "V" + ( py + cy )/2 + "H" + cx + "V" + cy;
      }
      tree.querySelector( "path" ).setAttribute( "d", d );
   }

   tiles = [ ...document.querySelectorAll( ".tree .tile" ) ];
   for ( tile of tiles ) {
      tile.addEventListener( "click", e => Tile_Select( e.currentTarget ) );
      // hover previews; leaving falls back to the pressed tile, so the panel never strands on a passing tile
      tile.addEventListener( "mouseenter", e => Dossier_Show( e.currentTarget ) );
      tile.addEventListener( "mouseleave", () => Dossier_Show( document.querySelector( ".tile[aria-pressed='true']" ) ) );
   }
   for ( el of document.querySelectorAll( "[data-step]" ) ) {
      el.addEventListener( "click", e => {
         let i;

         i = tiles.findIndex( t => t.getAttribute( "aria-pressed" ) == "true" );
         Tile_Select( tiles[ ( i + Number( e.currentTarget.dataset.step ) + tiles.length )%tiles.length ] );
      } );
   }
   Tile_Select( tiles[ 0 ] );

   addEventListener( "keydown", e => {
      if ( e.key == "Escape" ) {
         location.hash = "#map";
      }
   } );
   addEventListener( "hashchange", Route );
   addEventListener( "resize", Map_Draw );
   Map_Draw();
   Route();
}


Syx_Init();
