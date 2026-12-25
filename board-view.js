(function (root) {
  'use strict';
  // Engine arms run from the spinner outwards. Screen order is opposite above it.
  function armTiles(tiles, arm) {
    const ordered = arm === 2 ? tiles.slice().reverse() : tiles;
    return ordered.map(tile => arm === 0 || arm === 2 ? { ...tile, a: tile.b, b: tile.a } : { ...tile });
  }
  function isVertical(tile, arm) {
    const double = tile.a === tile.b;
    return arm > 1 ? !double : double;
  }
  function layout(board, horizontalLimit = 216, verticalLimit = 144) {
    const gap=4, length=72, thickness=38;
    const rootVertical=board.spinner;
    const rootWidth=rootVertical?thickness:length, rootHeight=rootVertical?length:thickness;
    const placed=[{tile:{...board.root},x:-rootWidth/2,y:-rootHeight/2,width:rootWidth,height:rootHeight,vertical:rootVertical,arm:null}];
    const directions=[[-1,0],[1,0],[0,-1],[0,1]];
    const bends=[[0,1],[0,-1],[-1,0],[1,0]];
    board.arms.forEach((tiles,arm)=>{
      let direction=directions[arm],previous=placed[0],segment=0,leg=0;
      for(const tile of tiles) {
        const threshold=direction[0]?horizontalLimit:verticalLimit;
        const turning=segment>=threshold;
        if(turning){leg++;direction=leg%2?bends[arm]:directions[arm];segment=0;}
        const [dx,dy]=direction, double=tile.a===tile.b;
        const vertical=dy!==0?!double:double;
        const width=vertical?thickness:length,height=vertical?length:thickness;
        const along=dx?width:height;
        let anchorX=previous.x+previous.width/2,anchorY=previous.y+previous.height/2;
        if(turning){
          const oldDirection=leg%2?directions[arm]:bends[arm];
          const oldAlong=oldDirection[0]?previous.width:previous.height;
          const offset=previous.tile.a===previous.tile.b?0:oldAlong/4;
          anchorX+=oldDirection[0]*offset;anchorY+=oldDirection[1]*offset;
        }
        anchorX+=dx*(previous.width/2+gap);anchorY+=dy*(previous.height/2+gap);
        const displayed=dx<0||dy<0?{...tile,a:tile.b,b:tile.a}:{...tile};
        const next={tile:displayed,x:anchorX+dx*along/2-width/2,y:anchorY+dy*along/2-height/2,width,height,vertical,arm,direction:[dx,dy]};
        placed.push(next);previous=next;segment+=along+gap;
      }
    });
    const minX=Math.min(...placed.map(p=>p.x)),minY=Math.min(...placed.map(p=>p.y));
    const maxX=Math.max(...placed.map(p=>p.x+p.width)),maxY=Math.max(...placed.map(p=>p.y+p.height));
    return {width:maxX-minX+16,height:maxY-minY+16,tiles:placed.map(p=>({...p,x:p.x-minX+8,y:p.y-minY+8}))};
  }
  function fitScale(width,height,tableWidth,tableHeight) {
    return Math.min(tableWidth<=640?.8:1,Math.max(1,tableWidth-32)/Math.max(1,width),Math.max(1,tableHeight-32)/Math.max(1,height));
  }
  function layoutForTable(board, tableWidth, tableHeight) {
    let best = layout(board, Infinity, Infinity);
    const scale = view => fitScale(view.width, view.height, tableWidth, tableHeight);
    let bestScale = scale(best);
    const maxScale = fitScale(1, 1, tableWidth, tableHeight);
    if (bestScale >= maxScale) return best;

    for (const verticalLimit of [Infinity, 216, 144]) {
      for (const horizontalLimit of [Infinity, 648, 432, 324, 216]) {
        const view = layout(board, horizontalLimit, verticalLimit);
        const candidateScale = scale(view);
        if (candidateScale <= bestScale) continue;
        const overlaps = view.tiles.some((a, index) => view.tiles.slice(index + 1).some(b =>
          a.x < b.x + b.width && b.x < a.x + a.width &&
          a.y < b.y + b.height && b.y < a.y + a.height));
        if (overlaps) continue;
        best = view;
        bestScale = candidateScale;
        if (bestScale >= maxScale) return best;
      }
    }
    return best;
  }
  function markerPosition(preferred, size, viewport, obstacles, reach = size * 2) {
    const gap = 4;
    const half = size / 2;
    const min = half + 2;
    const maxX = viewport.width - min;
    const maxY = viewport.height - min;
    if (maxX < min || maxY < min) return null;

    const clamp = (value, max) => Math.min(max, Math.max(min, value));
    const x = clamp(preferred.x, maxX);
    const y = clamp(preferred.y, maxY);
    // Compare centers against the same edges used to generate candidate positions.
    const fits = (cx, cy) => obstacles.every(rect =>
      cx <= rect.x - half - gap || cx >= rect.x + rect.width + half + gap ||
      cy <= rect.y - half - gap || cy >= rect.y + rect.height + half + gap);
    const distance = (cx, cy) => (cx - preferred.x) ** 2 + (cy - preferred.y) ** 2;
    if (distance(x, y) <= reach ** 2 && fits(x, y)) return { x, y };

    // A nearer free position can only start at a blocked edge or at the preferred coordinate.
    const xs = new Set([x]);
    const ys = new Set([y]);
    for (const rect of obstacles) {
      xs.add(clamp(rect.x - half - gap, maxX));
      xs.add(clamp(rect.x + rect.width + half + gap, maxX));
      ys.add(clamp(rect.y - half - gap, maxY));
      ys.add(clamp(rect.y + rect.height + half + gap, maxY));
    }

    let best = null;
    let bestDistance = reach ** 2;
    for (const cx of xs) {
      for (const cy of ys) {
        const candidateDistance = distance(cx, cy);
        if (candidateDistance > bestDistance || !fits(cx, cy)) continue;
        best = { x: cx, y: cy };
        bestDistance = candidateDistance;
      }
    }
    return best;
  }
  function poolCorner(current, viewport, pool, obstacles) {
    const inset = 8, clearance = 4;
    const right = viewport.width - pool.width - inset;
    const bottom = viewport.height - pool.height - inset;
    if (right < inset || bottom < inset) return null;
    const corners = [
      { x: right, y: inset }, { x: inset, y: inset },
      { x: right, y: bottom }, { x: inset, y: bottom }
    ];
    const origin = corners[current] ?? corners[0];
    const distance = point => (point.x - origin.x) ** 2 + (point.y - origin.y) ** 2;
    const free = [];
    for (const [index, corner] of corners.entries()) {
      if (obstacles.every(rect =>
        corner.x + pool.width + clearance <= rect.x ||
        corner.x >= rect.x + rect.width + clearance ||
        corner.y + pool.height + clearance <= rect.y ||
        corner.y >= rect.y + rect.height + clearance
      )) free.push({ ...corner, index });
    }
    return free.sort((a, b) => distance(a) - distance(b))[0] ?? null;
  }
  const api = { armTiles, isVertical, layout, layoutForTable, fitScale, markerPosition, poolCorner };
  if (typeof module !== 'undefined') module.exports = api;
  root.DominoBoardView = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
