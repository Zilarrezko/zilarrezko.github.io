// ==========================================================================
// cube -- the nav as a cube of sliding blocks
// ==========================================================================

// webgl2 rather than css 3d: 6 faces of 48x48 tiles is 13824 extruded blocks; as dom
// elements that is ~70k boxes' worth of composited layers, as one instanced draw it is
// a 220 kb attribute upload on the frames that animate and nothing on the others

"use strict";

const N = 48;
const H = N/2;
const TILES = N*N;
const S = 0.9; // tile size; the 0.1 left over is the dark seam
const DIST = 150;
const FOV = 0.42;
const PITCH = 0.06;
const YAW = -0.1;
const DUR = matchMedia( "( prefers-reduced-motion: reduce )" ).matches ? 0 : 1500;

const KIND = { plain: 0, dimple: 1, hole: 2, groove: 3, letter: 4 };
const KIND_H = [ 0, 0, 0, -0.8, 0 ];
const HOME = 4; // a view index past the four sections, and the title's item index
const VIEWS = [ "about", "projects", "blog", "ascii", "" ];
const ITEMS = [
   { label: "ABOUT", row: 14, gap: 2, h: 0.9 },
   { label: "PROJECTS", row: 22, gap: 2, h: 0.9 },
   { label: "BLOG", row: 30, gap: 2, h: 0.9 },
   { label: "ASCII", row: 38, gap: 2, h: 0.9 },
   { label: "JESSE COYLE", row: 6, gap: 1, h: -0.7 },
];

// 3x5 stencil glyphs, only the letters the labels use
const FONT = {
   A: "### #.# ### #.# #.#", B: "##. #.# ##. #.# ##.", C: "### #.. #.. #.. ###",
   E: "### #.. ##. #.. ###", G: "### #.. #.# #.# ###", I: "### .#. .#. .#. ###",
   J: "..# ..# ..# #.# ###", L: "#.. #.. #.. #.. ###", O: "### #.# #.# #.# ###",
   P: "### #.# ### #.. #..", R: "### #.# ##. #.# #.#", S: "### #.. ### ..# ###",
   T: "### .#. .#. .#. .#.", U: "#.# #.# #.# #.# ###", Y: "#.# #.# ### .#. .#.", " ": "... ... ... ... ...",
};

// face bases in cube space: right, down, out; sides first so face = turn mod 4
const FACES = [
   [ 1, 0, 0, 0, -1, 0, 0, 0, 1 ],
   [ 0, 0, -1, 0, -1, 0, 1, 0, 0 ],
   [ -1, 0, 0, 0, -1, 0, 0, 0, -1 ],
   [ 0, 0, 1, 0, -1, 0, -1, 0, 0 ],
   [ 1, 0, 0, 0, 0, 1, 0, 1, 0 ],
   [ 1, 0, 0, 0, 0, -1, 0, -1, 0 ],
];

const VS = `#version 300 es
layout( location = 0 ) in vec3 a_pos;
layout( location = 1 ) in vec3 a_nrm;
layout( location = 2 ) in vec4 a_tile;
uniform mat4 u_vp;
uniform mat3 u_rot;
uniform vec3 u_basis[ 18 ];
uniform vec4 u_screen;
uniform float u_core;
out vec3 v_n;
out vec2 v_uv;
out vec2 v_cell;
out float v_z;
flat out vec4 v_tile;
flat out vec3 v_r;
flat out vec3 v_d;
flat out vec3 v_o;
flat out float v_top;
flat out float v_face;
void main() {
   int face = gl_InstanceID/${TILES};
   int i = gl_InstanceID - face*${TILES};
   vec3 r = u_rot*u_basis[ face*3 ];
   vec3 d = u_rot*u_basis[ face*3 + 1 ];
   vec3 o = u_rot*u_basis[ face*3 + 2 ];
   vec2 uv = vec2( float( i%${N} ), float( i/${N} ) ) + 0.5 + a_pos.xy*${S.toFixed( 2 )};
   float z = mix( -1.0, a_tile.x, a_pos.z );
   vec3 p = ( uv.x - ${H}.0 )*r + ( uv.y - ${H}.0 )*d + ( ${H}.0 + z )*o;
   if ( u_core > 0.5 ) {
      p = u_rot*( vec3( a_pos.xy, a_pos.z - 0.5 )*${2*H - 1}.0 );
   }
   v_n = a_nrm.x*r + a_nrm.y*d + a_nrm.z*o;
   v_uv = uv;
   v_cell = a_pos.xy;
   v_z = z;
   v_tile = a_tile;
   v_r = r;
   v_d = d;
   v_o = o;
   v_top = a_nrm.z;
   v_face = float( face );
   gl_Position = u_vp*vec4( p, 1.0 );
   gl_Position.xy = gl_Position.xy*u_screen.xy + u_screen.zw*gl_Position.w;
}`;

const FS = `#version 300 es
precision highp float;
in vec3 v_n;
in vec2 v_uv;
in vec2 v_cell;
in float v_z;
flat in vec4 v_tile;
flat in vec3 v_r;
flat in vec3 v_d;
flat in vec3 v_o;
flat in float v_top;
flat in float v_face;
uniform float u_core;
out vec4 o_color;
float Hash( vec2 p ) {
   return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) )*43758.5453 );
}
float Noise( vec2 p ) {
   vec2 i = floor( p );
   vec2 f = fract( p );
   f = f*f*( 3.0 - 2.0*f );
   return mix( mix( Hash( i ), Hash( i + vec2( 1, 0 ) ), f.x ), mix( Hash( i + vec2( 0, 1 ) ), Hash( i + vec2( 1, 1 ) ), f.x ), f.y );
}
void main() {
   if ( u_core > 0.5 ) {
      o_color = vec4( 0.07, 0.045, 0.028, 1.0 );
      return;
   }
   float kind = v_tile.z;
   vec2 c = v_cell;
   vec3 n = normalize( v_n );
   float dark = 0.0;
   if ( v_top > 0.5 ) {
      // fake bevel: tilt the normal toward the nearest edge in a thin band
      float bevel = smoothstep( 0.36, 0.5, max( abs( c.x ), abs( c.y ) ) );
      vec2 e = abs( c.x ) > abs( c.y ) ? vec2( sign( c.x ), 0.0 ) : vec2( 0.0, sign( c.y ) );
      vec2 tilt = e*bevel*0.9;
      float r = length( c );
      if ( kind == ${KIND.dimple}.0 ) {
         tilt -= c/0.3*0.7*step( r, 0.3 );
      }
      if ( kind == ${KIND.hole}.0 ) {
         dark = step( r, 0.4 );
         tilt += c/0.45*0.8*step( 0.4, r )*step( r, 0.47 );
      }
      if ( kind == ${KIND.groove}.0 ) {
         dark = 1.0;
      }
      n = normalize( v_o + tilt.x*v_r + tilt.y*v_d );
   }
   // brushed bronze with a wood-like figure that runs across tiles, as on the reference
   vec2 p = v_uv + v_face*17.0;
   float figure = sin( p.y*0.55 + Noise( p*vec2( 0.08, 0.2 ) )*9.0 + Noise( p*0.5 )*1.5 );
   float brush = Noise( vec2( p.x*0.6, p.y*30.0 ) );
   float tone = 0.5 + 0.3*figure + 0.25*( brush - 0.5 ) + 0.18*( Hash( floor( v_uv ) + v_face ) - 0.5 );
   vec3 base = mix( vec3( 0.30, 0.20, 0.12 ), vec3( 0.80, 0.62, 0.40 ), clamp( tone, 0.0, 1.0 ) );
   if ( kind == ${KIND.letter}.0 ) {
      base = mix( base, vec3( 0.98, 0.84, 0.56 ), 0.65*clamp( abs( v_tile.x )*1.5, 0.0, 1.0 ) ); // a sunk letter is plain metal again
   }
   vec3 l = normalize( vec3( -0.55, 0.65, 0.85 ) );
   vec3 v = vec3( 0.0, 0.0, 1.0 );
   float diff = max( dot( n, l ), 0.0 );
   float spec = pow( max( dot( reflect( -l, n ), v ), 0.0 ), 20.0 );
   vec3 col = base*( 0.16 + 0.95*diff ) + spec*vec3( 1.0, 0.82, 0.55 )*0.45;
   col *= 1.0 - 0.6*v_tile.y;
   col *= 0.35 + 0.65*smoothstep( -1.0, 0.0, v_z ); // walls darken into the seams and pits
   col += v_tile.w*vec3( 0.85, 0.40, 0.18 )*( kind == ${KIND.letter}.0 ? 0.55 : 0.0 );
   col = mix( col, vec3( 0.015 ), dark );
   o_color = vec4( col, 1.0 );
}`;


// ==========================================================================
// locals
// ==========================================================================

const layout_kind = new Uint8Array( TILES );
const layout_item = new Uint8Array( TILES );
const item_box = []; // per item: col0, row0, col1, row1 of the label and its groove
const heights = new Float32Array( TILES );
const inst = new Float32Array( 6*TILES*4 ); // per tile: height, shadow, kind, glow

const stage = document.getElementById( "stage" );
const canvas = document.getElementById( "gl" );
const dock = document.getElementById( "dock" );
const panel = document.getElementById( "panel" );
const links = []; // by item index, not dom order
const sections = VIEWS.slice( 0, HOME ).map( ( v ) => document.getElementById( v ) );
// the cube is drawn only on frames that change it, so the last frame must survive capture
const gl = canvas.getContext( "webgl2", { antialias: true, preserveDrawingBuffer: true } );

const cube = {
   view: HOME,
   turn_from: 0,
   turn_to: 0,
   face_from: 0,
   face_to: 0,
   rect_from: [ 0, 0, 0 ], // centre x, centre y, face size, in css px of the stage
   rect_to: [ 0, 0, 0 ],
   t0: 0,
   last: 0,
   swapped: true,
   running: false,
   rise: [ 0, 0, 0, 0, 0, 0 ],
   sel: [ HOME, HOME, HOME, HOME, HOME, HOME ],
   hl: 0,
   hv: [ 0, 0, 0, 0, 0 ],
   rot: [ 1, 0, 0, 0, 1, 0, 0, 0, 1 ],
   screen: [ 1, 1, 0, 0 ],
   focal: 1,
   aspect: 1,
};
let u_vp, u_rot, u_screen, u_core;


function Fill( kind, row0, row1, col0, col1 ) {
   for ( let r = row0; r <= row1; r += 1 ) {
      for ( let c = col0; c <= col1; c += 1 ) {
         layout_kind[ r*N + c ] = kind;
      }
   }
}


function Clamp( x ) {
   return Math.min( 1, Math.max( 0, x ) );
}


function Ease( x ) {
   return x*x*( 3 - 2*x );
}


function BuildLayout() {
   Fill( KIND.dimple, 1, 3, 3, 39 );
   Fill( KIND.hole, 1, 3, 44, 44 );
   Fill( KIND.dimple, 46, 46, 12, 35 );
   for ( let i = 0; i < ITEMS.length; i += 1 ) {
      const it = ITEMS[ i ];
      const pitch = 3 + it.gap;
      const w = it.label.length*pitch - it.gap;
      const c0 = Math.floor( ( N - w )/2 );
      for ( let k = 0; k < it.label.length; k += 1 ) {
         const glyph = FONT[ it.label[ k ] ];
         for ( let r = 0; r < 5; r += 1 ) {
            for ( let c = 0; c < 3; c += 1 ) {
               if ( glyph[ r*4 + c ] === "#" ) {
                  const t = ( it.row + r )*N + c0 + k*pitch + c;
                  layout_kind[ t ] = KIND.letter;
                  layout_item[ t ] = i;
               }
            }
         }
      }
      item_box.push( [ c0 - 1, it.row - 1, c0 + w + 1, it.row + 7 ] ); // tile corners, not tiles
   }
   for ( let i = 0; i < HOME; i += 1 ) {
      Fill( KIND.groove, ITEMS[ i ].row + 6, ITEMS[ i ].row + 6, 9, 38 );
   }
}


function Shader( type, src ) {
   const s = gl.createShader( type );

   gl.shaderSource( s, src );
   gl.compileShader( s );
   if ( !gl.getShaderParameter( s, gl.COMPILE_STATUS ) ) {
      console.error( gl.getShaderInfoLog( s ) );
   }
   return s;
}


function InitGL() {
   const prog = gl.createProgram();
   const box = [];
   const quad = [ -1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1 ];

   gl.attachShader( prog, Shader( gl.VERTEX_SHADER, VS ) );
   gl.attachShader( prog, Shader( gl.FRAGMENT_SHADER, FS ) );
   gl.linkProgram( prog );
   gl.useProgram( prog );
   // a box with x, y in -0.5 .. 0.5 and z in 0 .. 1, so z picks bottom or top
   for ( let a = 0; a < 3; a += 1 ) {
      for ( let s = -1; s <= 1; s += 2 ) {
         for ( let q = 0; q < 12; q += 2 ) {
            const p = [ 0, 0, 0 ];
            const n = [ 0, 0, 0 ];
            p[ a ] = s;
            p[ ( a + 1 )%3 ] = quad[ q ];
            p[ ( a + 2 )%3 ] = quad[ q + 1 ];
            n[ a ] = s;
            box.push( p[ 0 ]*0.5, p[ 1 ]*0.5, p[ 2 ]*0.5 + 0.5, n[ 0 ], n[ 1 ], n[ 2 ] );
         }
      }
   }
   gl.bindVertexArray( gl.createVertexArray() );
   gl.bindBuffer( gl.ARRAY_BUFFER, gl.createBuffer() );
   gl.bufferData( gl.ARRAY_BUFFER, new Float32Array( box ), gl.STATIC_DRAW );
   gl.enableVertexAttribArray( 0 );
   gl.vertexAttribPointer( 0, 3, gl.FLOAT, false, 24, 0 );
   gl.enableVertexAttribArray( 1 );
   gl.vertexAttribPointer( 1, 3, gl.FLOAT, false, 24, 12 );
   gl.bindBuffer( gl.ARRAY_BUFFER, gl.createBuffer() );
   gl.bufferData( gl.ARRAY_BUFFER, inst, gl.DYNAMIC_DRAW );
   gl.enableVertexAttribArray( 2 );
   gl.vertexAttribPointer( 2, 4, gl.FLOAT, false, 16, 0 );
   gl.vertexAttribDivisor( 2, 1 );
   gl.uniform3fv( gl.getUniformLocation( prog, "u_basis" ), FACES.flat() );
   u_vp = gl.getUniformLocation( prog, "u_vp" );
   u_rot = gl.getUniformLocation( prog, "u_rot" );
   u_screen = gl.getUniformLocation( prog, "u_screen" );
   u_core = gl.getUniformLocation( prog, "u_core" );
   gl.enable( gl.DEPTH_TEST );
   gl.clearColor( 0, 0, 0, 0 );
}


// rotation is pitch after yaw; row-major here, transposed on upload
function SetRotation( yaw ) {
   const cy = Math.cos( yaw );
   const sy = Math.sin( yaw );
   const cx = Math.cos( PITCH );
   const sx = Math.sin( PITCH );

   cube.rot = [ cy, 0, sy, sx*sy, cx, -sx*cy, -cx*sy, sx, cx*cy ];
   return cube.rot;
}


// cube space to stage css px, the same sum the vertex shader does
function Project( p ) {
   const m = cube.rot;
   const x = m[ 0 ]*p[ 0 ] + m[ 1 ]*p[ 1 ] + m[ 2 ]*p[ 2 ];
   const y = m[ 3 ]*p[ 0 ] + m[ 4 ]*p[ 1 ] + m[ 5 ]*p[ 2 ];
   const z = m[ 6 ]*p[ 0 ] + m[ 7 ]*p[ 1 ] + m[ 8 ]*p[ 2 ];
   const w = DIST - z;
   const nx = cube.focal/cube.aspect*x/w*cube.screen[ 0 ] + cube.screen[ 2 ];
   const ny = cube.focal*y/w*cube.screen[ 1 ] + cube.screen[ 3 ];

   return [ ( nx + 1 )/2*stage.clientWidth, ( 1 - ny )/2*stage.clientHeight ];
}


function TargetRect( view ) {
   const s = stage.getBoundingClientRect();
   const d = dock.getBoundingClientRect();

   if ( view === HOME ) {
      return [ s.width/2, s.height*0.46, Math.min( s.width*0.8, s.height*0.68, 600 ) ];
   }
   return [ d.left + d.width/2 - s.left, d.top + d.height/2 - s.top, d.width*0.84 ];
}


function ViewFromHash() {
   const i = VIEWS.indexOf( location.hash.slice( 1 ) );

   return i < 0 ? HOME : i;
}


// heights and shadows of every block; letters rise in a wave from the left
function Tiles() {
   for ( let f = 0; f < 6; f += 1 ) {
      const side = f < 4 ? 1 : 0; // top and bottom stay plain
      const rise = cube.rise[ f ];
      const sel = cube.sel[ f ];
      const o = f*TILES*4;

      for ( let i = 0; i < TILES; i += 1 ) {
         const kind = layout_kind[ i ]*side;
         let h = KIND_H[ kind ];
         let glow = 0;

         if ( kind === KIND.letter ) {
            const it = layout_item[ i ];
            const lift = Ease( Clamp( rise*1.5 - ( i%N )/N*0.5 ) );
            const pressed = it === sel ? 1 : 0;
            h = ITEMS[ it ].h*( 1 - 0.8*pressed + 0.6*cube.hv[ it ] )*lift;
            glow = Math.max( 0.6*pressed, cube.hv[ it ] )*lift;
         }
         heights[ i ] = h;
         inst[ o + i*4 ] = h;
         inst[ o + i*4 + 2 ] = kind;
         inst[ o + i*4 + 3 ] = glow;
      }
      // light comes from the upper left, so a block shades its right and lower neighbours
      for ( let r = 1; r < N; r += 1 ) {
         for ( let c = 1; c < N; c += 1 ) {
            const i = r*N + c;
            const occluder = Math.max( heights[ i - 1 ], heights[ i - N ], heights[ i - N - 1 ] );
            inst[ o + i*4 + 1 ] = Clamp( ( occluder - heights[ i ] )*0.7 );
         }
      }
   }
}


function Draw() {
   const r = cube.rect_now;
   const k = cube.focal*H/( DIST - H );
   const s = r[ 2 ]/( stage.clientHeight*k );
   const m = SetRotation( YAW - cube.turn_now*Math.PI/2 );

   cube.screen = [ s, s, 2*r[ 0 ]/stage.clientWidth - 1, 1 - 2*r[ 1 ]/stage.clientHeight ];
   Tiles();
   gl.bufferSubData( gl.ARRAY_BUFFER, 0, inst );
   gl.uniformMatrix3fv( u_rot, false, [ m[ 0 ], m[ 3 ], m[ 6 ], m[ 1 ], m[ 4 ], m[ 7 ], m[ 2 ], m[ 5 ], m[ 8 ] ] );
   gl.uniform4fv( u_screen, cube.screen );
   gl.clear( gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT );
   gl.uniform1f( u_core, 0 );
   gl.drawArraysInstanced( gl.TRIANGLES, 0, 36, 6*TILES );
   gl.uniform1f( u_core, 1 );
   gl.drawArraysInstanced( gl.TRIANGLES, 0, 36, 1 );
}


// the real links sit over their projected rows, so hover, focus and click are the browser's own
function PlaceLinks() {
   const b = FACES[ cube.face_to ];

   for ( let i = 0; i < links.length; i += 1 ) {
      const box = item_box[ i ];
      const xs = [];
      const ys = [];
      for ( let j = 0; j < 4; j += 1 ) {
         const u = box[ ( j & 1 )*2 ] - H;
         const v = box[ 1 + ( j & 2 ) ] - H;
         const p = Project( [ u*b[ 0 ] + v*b[ 3 ] + H*b[ 6 ], u*b[ 1 ] + v*b[ 4 ] + H*b[ 7 ], u*b[ 2 ] + v*b[ 5 ] + H*b[ 8 ] ] );
         xs.push( p[ 0 ] );
         ys.push( p[ 1 ] );
      }
      links[ i ].style.left = Math.min( ...xs ) + "px";
      links[ i ].style.top = Math.min( ...ys ) + "px";
      links[ i ].style.width = Math.max( ...xs ) - Math.min( ...xs ) + "px";
      links[ i ].style.height = Math.max( ...ys ) - Math.min( ...ys ) + "px";
   }
}


function Show() {
   for ( let i = 0; i < sections.length; i += 1 ) {
      sections[ i ].hidden = i !== cube.view;
   }
   for ( let i = 0; i < links.length; i += 1 ) {
      links[ i ].toggleAttribute( "aria-current", i === cube.view );
   }
   panel.classList.toggle( "shown", cube.view !== HOME );
   scrollTo( 0, 0 );
}


function Frame( now ) {
   const u = DUR ? Clamp( ( now - cube.t0 )/DUR ) : 1;
   const m = Ease( Clamp( ( u - 0.1 )/0.6 ) );
   const ease_hover = DUR ? Clamp( ( now - cube.last )/1000*14 ) : 1;
   let settled = u >= 1;

   cube.last = now;
   cube.turn_now = cube.turn_from + ( cube.turn_to - cube.turn_from )*m;
   for ( let i = 0; i < 3; i += 1 ) {
      cube.rect_now[ i ] = cube.rect_from[ i ] + ( cube.rect_to[ i ] - cube.rect_from[ i ] )*m;
   }
   cube.rise[ cube.face_from ] = cube.rise_start*( 1 - Ease( Clamp( u/0.3 ) ) );
   cube.rise[ cube.face_to ] = Ease( Clamp( ( u - 0.5 )/0.5 ) );
   if ( u >= 0.55 && !cube.swapped ) {
      cube.swapped = true;
      Show();
   }
   for ( let i = 0; i < cube.hv.length; i += 1 ) {
      const target = i === cube.hl ? 1 : 0;
      cube.hv[ i ] += ( target - cube.hv[ i ] )*ease_hover;
      settled = settled && Math.abs( target - cube.hv[ i ] ) < 0.01;
   }
   Draw();
   if ( settled ) {
      cube.running = false;
      PlaceLinks();
   }
   else {
      requestAnimationFrame( Frame );
   }
}


function Kick() {
   if ( !cube.running ) {
      cube.running = true;
      cube.last = performance.now();
      requestAnimationFrame( Frame );
   }
}


// order is home, about, projects, blog, ascii: forward turns bring the right face round
function Go( view ) {
   const dir = Math.sign( ( view + 1 )%5 - ( cube.view + 1 )%5 );

   cube.turn_from = cube.turn_now;
   cube.turn_to += dir;
   cube.face_from = cube.face_to;
   cube.face_to = ( cube.turn_to%4 + 4 )%4;
   cube.rise_start = cube.rise[ cube.face_from ];
   cube.sel[ cube.face_to ] = view;
   cube.view = view;
   cube.hl = view === HOME ? 0 : -1;
   cube.t0 = performance.now();
   cube.swapped = false;
   document.body.className = view === HOME ? "home" : "section";
   panel.classList.remove( "shown" );
   cube.rect_from = cube.rect_now.slice();
   cube.rect_to = TargetRect( view );
   Kick();
}


function Resize() {
   const dpr = Math.min( 2, devicePixelRatio );
   const near = 50;
   const far = 300;
   const a = ( far + near )/( near - far );
   const b = 2*far*near/( near - far );

   canvas.width = Math.round( stage.clientWidth*dpr );
   canvas.height = Math.round( stage.clientHeight*dpr );
   gl.viewport( 0, 0, canvas.width, canvas.height );
   cube.aspect = stage.clientWidth/stage.clientHeight;
   cube.focal = 1/Math.tan( FOV/2 );
   gl.uniformMatrix4fv( u_vp, false, [ cube.focal/cube.aspect, 0, 0, 0, 0, cube.focal, 0, 0, 0, 0, a, -1, 0, 0, b - DIST*a, DIST ] );
   cube.rect_to = TargetRect( cube.view );
   cube.rect_from = cube.rect_to;
   cube.rect_now = cube.rect_to.slice();
   Kick();
}


function Hover( i ) {
   cube.hl = i;
   Kick();
}


function Unhover() {
   cube.hl = cube.view === HOME ? cube.hl : -1;
   Kick();
}


// ==========================================================================
// boot
// ==========================================================================

document.querySelectorAll( "#menu a" ).forEach( ( a ) => {
   const i = Number( a.dataset.item );
   links[ i ] = a;
   a.addEventListener( "mouseenter", () => Hover( i ) );
   a.addEventListener( "focus", () => Hover( i ) );
   a.addEventListener( "mouseleave", Unhover );
   a.addEventListener( "blur", Unhover );
} );

addEventListener( "keydown", ( e ) => {
   const order = [ HOME, 0, 1, 2, 3 ];
   const step = { ArrowDown: 1, ArrowUp: -1 }[ e.key ] || 0;
   const in_menu = links.includes( document.activeElement );

   if ( step !== 0 && ( in_menu || cube.view === HOME ) ) {
      e.preventDefault();
      links[ order[ ( order.indexOf( cube.hl ) + step + 5 )%5 ] ].focus();
   }
   if ( e.key === "Enter" && !in_menu && cube.view === HOME ) {
      location.hash = links[ cube.hl ].getAttribute( "href" );
   }
   if ( e.key === "Escape" ) {
      location.hash = "";
   }
} );

BuildLayout();
cube.view = ViewFromHash();
cube.turn_now = 0;
document.body.className = cube.view === HOME ? "home" : "section";
if ( gl ) {
   InitGL();
   Resize();
   addEventListener( "resize", Resize );
   addEventListener( "hashchange", () => Go( ViewFromHash() ) );
   Go( cube.view );
}
else {
   document.documentElement.classList.add( "nogl" );
   Show();
   addEventListener( "hashchange", () => {
      cube.view = ViewFromHash();
      document.body.className = cube.view === HOME ? "home" : "section";
      Show();
   } );
}
