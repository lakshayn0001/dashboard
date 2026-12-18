// Run with node scripts/dmat-core.cjs to reproduce the five fixed Core papers.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const range = n => Array.from({ length: n }, (_, i) => i);
let seed = 45179;
function rand(n) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor(seed / 4294967296 * n);
}
function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const pick = a => a[rand(a.length)];
const distinct = a => new Set(a).size === a.length;
const letters = 'ABCDE';
const rows = range(5).map(r => range(5).map(c => 5*r+c));
const cols = range(5).map(c => rows.map(row => row[c]));
const cells = range(25);
const label = i => 'R' + (1+Math.floor(i/5)) + 'C' + (1+i%5);
const mod = (n, m) => (n%m+m)%m;

// Every completion is forced by singles. Use simultaneous rounds so the depth
// does not depend on scan order. Only accept targets at least five rounds deep.
function candidates(grid, i) {
  const peers = [...rows[Math.floor(i/5)], ...cols[i%5]];
  return [...letters].filter(x => !peers.some(j => grid[j] === x));
}
function latin() {
  for (;;) {
    const r = shuffle(range(5)), c = shuffle(range(5)), abc = shuffle(letters);
    const base = pick([['01234','12340','23401','34012','40123'],
      ['01234','10342','23401','34120','42013']]);
    const full = cells.map(i => abc[base[r[Math.floor(i/5)]][c[i%5]]]);
    for (const line of [...rows, ...cols]) assert(distinct(line.map(i => full[i])));
    const clues = shuffle(cells).slice(0, 7+rand(3));
    const puzzle = full.map((x,i) => clues.includes(i) ? x : '.');
    const grid = [...puzzle], rounds = [];
    while (grid.includes('.')) {
      const free = cells.filter(i => grid[i] === '.');
      const options = new Map(free.map(i => [i,candidates(grid,i)]));
      const forced = new Map();
      for (const [i,a] of options) if (a.length === 1) forced.set(i, 'cell');
      for (const [j,line] of [...rows,...cols].entries()) {
        for (const x of letters) {
          const slots = line.filter(i => options.get(i)?.includes(x));
          if (slots.length === 1 && !forced.has(slots[0])) {
            forced.set(slots[0], (j < 5 ? 'row ' : 'column ') + (1+j%5));
          }
        }
      }
      if (!forced.size) break;
      rounds.push([...forced].map(([i,why]) => {
        grid[i] = full[i];
        return {i, why};
      }));
    }
    if (grid.includes('.') || rounds.length < 5) continue;
    const deep = rounds.at(-1).filter(({i}) => candidates(puzzle,i).length >= 3);
    if (!deep.length) continue;
    const {i} = pick(deep);
    const steps = rounds.map(round => round.map(({i,why}) =>
      label(i)+' = '+grid[i]+(why==='cell' ? '' : ' (only slot in '+why+')')).join(', '));
    puzzle[i] = '?';
    return {grid: puzzle.join(''), key: [grid[i]], steps};
  }
}

// Enumerate legal paths and discard any four-frame prefix with two possible
// continuations within a path family. A ring and a reflecting track are paired.
const tracks = [];
for (const steps of [[1,2,3,4,5],[2,3,4,5,6],[1,3,1,3,1],[2,1,2,1,2],[3,2,3,2,3],[2,2,2,2,2]]) {
  function add(ring, at, rule) {
    let d = 0;
    const points = [at(0), ...steps.map(s => at(d+=s)), at(d+1), at(d+2)];
    tracks.push({ring,points,rule:rule+' · '+steps.join(', ')+' cells'});
  }
  for (const cells of [[0,1,2,3,4,9,14,19,24,23,22,21,20,15,10,5],[6,7,8,13,18,17,16,11]]) {
    for (const start of range(cells.length)) for (const sign of [-1,1]) {
      add(true, d=>cells[mod(start+d*sign,cells.length)],
        (cells.length===16?'Outer':'Inner')+' ring, '+(sign===1?'clockwise':'counterclockwise'));
    }
  }
  const reflect = n => 4-Math.abs(4-mod(n,8));
  for (const x of range(5)) for (const y of range(5)) {
    for (const [dx,dy,name] of [[1,0,'right'],[-1,0,'left'],[0,1,'down'],[0,-1,'up'],
      [1,1,'down-right'],[1,-1,'up-right'],[-1,1,'down-left'],[-1,-1,'up-left']]) {
      if (x+dx<0 || x+dx>4 || y+dy<0 || y+dy>4) continue;
      add(false,d=>5*reflect(y+dy*d)+reflect(x+dx*d),'Bounce, initially '+name);
    }
  }
}
const groups = new Map();
for (const t of tracks) {
  const prefix = t.points.slice(0,4).join();
  if (!groups.has(prefix)) groups.set(prefix,[]);
  groups.get(prefix).push(t);
}
const paths = [...groups.values()].filter(a=>a.every(t=>t.points.slice(4,6).join()===a[0].points.slice(4,6).join()))
  .map(a=>a[0]).filter(t=>new Set(t.points.slice(0,4)).size>=3);
const rings = paths.filter(t=>t.ring), bounces = paths.filter(t=>!t.ring);
const turns = [[1,2,3,4,5],[2,3,4,5,6],[2,-1,2,-1,2],[1,-3,1,-3,1],[3,1,3,1,3],[1,1,1,1,1]];
function figure() {
  const [a,b] = shuffle([pick(rings),pick(bounces)]);
  if (range(6).some(i=>a.points[i]===b.points[i])) return figure();
  const start = rand(8), sign = pick([1,-1]);
  const spin = pick(turns).map(s=>s*sign);
  const shade = pick(['012012','021021','001100','011001','010101']);
  const fills = shuffle([0,1,2]);
  const frames = range(6).map(i=>[a.points[i],b.points[i],
    mod(start+spin.slice(0,i).reduce((x,y)=>x+y,0),8),fills[shade[i]]]);
  const key = [];
  const choices = [4,5].map(i=>{
    const [p,q,angle,fill] = frames[i];
    const alt = (t,x,y) => pick(t.points.filter(z=>z!==x && z!==y));
    const u = alt(a,p,q), v = alt(b,q,p);
    if (u===v) return null;
    const other = [u,v,mod(angle+pick([-2,-1,1,2]),8),pick(fills.filter(f=>f!==fill))];
    // Three of six choices match each attribute. Different pairs of choices
    // share different features, so a single attribute never gives the key.
    const masks = shuffle([0,15,...shuffle([1,2,3,4,5,6,7]).slice(0,2).flatMap(n=>[n,15-n])]);
    key.push('ABCDEF'[masks.indexOf(0)]);
    return masks.map(m=>frames[i].map((x,j)=>m & (1<<j) ? other[j] : x));
  });
  if (choices.includes(null)) return figure();
  const steps = ['Triangle · '+a.rule, 'Disc · '+b.rule,
    'Triangle turns in 45° steps (+ clockwise, − counterclockwise) · '+spin.join(', '),
    'Disc fills · '+frames.map(f=>['white','grey','black'][f[3]]).join(' → '),
    ...[4,5].map(i=>'Frame '+(i+1)+' · triangle '+label(frames[i][0])+' '+
      ['↑','↗','→','↘','↓','↙','←','↖'][frames[i][2]]+', disc '+label(frames[i][1]))];
  return {frames:frames.slice(0,4),choices,key,steps};
}

// Each template returns four left sides, their values, and a solution route.
// Scramble letters and lines, then exhaustively check all 20^4 assignments.
const systems = [
  (a,b,c,d)=>[
    ['A + B + C',a+b+c],['A + B − D',a+b-d],['C × D',c*d],['A × C − B',a*c-b],
    `Subtract the two lines containing A + B. Now C + D = ${c+d} and C × D = ${c*d}, giving ${c} and ${d} in some order. For each order use A + B = ${a+b+c} − C and add it to A × C − B. Divide by C + 1 to get A, then recover B. Only C = ${c} works in range.`],
  (a,b,c,d)=>[
    ['A × B + C',a*b+c],['A × B − D',a*b-d],['C − D',c-d],['2 × A + B',2*a+b],
    `Subtract the product lines to get C + D = ${c+d}. Combine with C − D to get C = ${c}, D = ${d}. Factor ${a*b} into A × B. Only A = ${a}, B = ${b} gives the weighted sum in range.`],
  (a,b,c,d)=>[
    ['A + 2 × B − C',a+2*b-c],['C + 2 × D − A',c+2*d-a],['B × D',b*d],['A × D + C',a*d+c],
    `Add the lines with opposite A and C terms. Halving gives B + D = ${b+d}. With their product, try ${b} and ${d} in both orders. Add A − C = ${a+2*b-c} − 2B to A × D + C to isolate A × (D + 1). Only D = ${d} leaves both values valid. A − C = ${a-c}.`],
  (a,b,c,d)=>[
    ['A × (B + C)',a*(b+c)],['A × B − D',a*b-d],['A × C − D',a*c-d],['B + D',b+d],
    `Expand A × (B + C) and subtract the lines for AB − D and AC − D. What remains is 2D = ${2*d}. Thus D = ${d} and B = ${b}. Now AB = ${a*b}, then AC = ${a*c}. Divide by the known factor each time.`],
  (a,b,c,d)=>[
    ['A × B + C × D',a*b+c*d],['A × B − C × D',a*b-c*d],['A + D',a+d],['B + 2 × C',b+2*c],
    `Add and subtract the product lines, then halve. AB = ${a*b}, CD = ${c*d}. Pair a divisor A of ${a*b} with D = ${a+d} − A dividing ${c*d}. Test B + 2C on the resulting quotients. The surviving pair is A = ${a}, D = ${d}.`],
  (a,b,c,d)=>[
    ['2 × A + B + C',2*a+b+c],['A + 2 × B + D',a+2*b+d],['C + D',c+d],['A × D',a*d],
    `Add the two longer lines and remove C + D. This gives 3(A + B) = ${3*(a+b)}. Remove A + B from 2A + B + C to get A + C = ${a+c}, so A − D = ${a-d}. Factor AD with this difference. A = ${a}, D = ${d}. Subtract for B and C.`],
  (a,b,c,d)=>[
    ['(A + B) × C', (a+b)*c],['(A − B) × C',(a-b)*c],['A + D',a+d],['B + C − D',b+c-d],
    `Half the sum and half the difference give AC = ${a*c} and BC = ${b*c}. Adding the other lines gives A + B + C = ${a+b+c}. Split that total into factors C and A + B of ${(a+b)*c}. Only C = ${c} gives valid quotients and D = ${d}.`],
  (a,b,c,d)=>[
    ['A × B − C',a*b-c],['(A + 2) × B + D',(a+2)*b+d],['C + D',c+d],['A + 2 × C',a+2*c],
    `Subtract AB − C from the longer product expression to obtain 2B + C + D = ${2*b+c+d}. Remove C + D, then halve for B = ${b}. Double AB − C and add A + 2C to get ${2*b+1}A = ${(2*b+1)*a}. Recover C and D by subtraction.`],
  (a,b,c,d)=>[
    ['A + B + C + D',a+b+c+d],['A × B',a*b],['C × D',c*d],['B − C',b-c],
    `List factors B of ${a*b} and C of ${c*d} that differ by ${b-c} in that order. Restore A and D from the products and check the total. B = ${b}, C = ${c} give A + D = ${a+d} and the required sum.`],
  (a,b,c,d)=>[
    ['A × (B − C)',a*(b-c)],['A + D',a+d],['D × (B − C)',d*(b-c)],['2 × B + C',2*b+c],
    `Add the product lines and divide by A + D. This gives B − C = ${b-c}. Add it to 2B + C, giving 3B = ${3*b}. Thus B = ${b}, C = ${c}. Divide the two products by ${b-c} to get A and D.`],
  (a,b,c,d)=>[
    ['A × B + C',a*b+c],['B × D − C',b*d-c],['A + D',a+d],['A + C − D',a+c-d],
    `Add the lines containing B to get B(A + D) = ${b*(a+d)}. Hence B = ${b}. Remove BD − C from B × (A + D) to confirm AB + C. Subtract A + C − D from AB + C and remove A + D to get (B − 2)A = ${(b-2)*a}. Thus A = ${a}. Use the sum for D and AB + C for C.`],
  (a,b,c,d)=>[
    ['A × (B + 1)',a*(b+1)],['B × (A + 1)',b*(a+1)],['C + D − A',c+d-a],['2 × C − D + B',2*c-d+b],
    `Subtract the two products after expanding. A − B = ${a-b}. Add the other two lines and restore A − B to get 3C = ${3*c}. For A × (B + 1) = ${a*(b+1)}, the factors differ by ${a-b-1} in order. A = ${a}, B = ${b}. Now D = ${c+d-a} + A − C = ${d}.`]
];
function equation(type) {
  const values = shuffle(range(18).map(x=>x+3)).slice(0,4);
  const [a,b,c,d] = values;
  if ((type===6 && a<=b) || (type===9 && b-c<3) || (type===8 && b<c)) return equation(type);
  const vars = shuffle('ABCD');
  const replace = str=>str.replace(/(?<![a-zA-Z])[ABCD]+\b/g,word=>[...word].map(x=>vars[letters.indexOf(x)]).join(''));
  const parts = systems[type](...values);
  const why = replace(parts.pop());
  if (parts.some(([,x])=>x<=0 || x>360)) return equation(type);
  const lines = shuffle(parts).map(([lhs,n])=>replace(lhs)+' = '+n);
  const key = range(4).map(i=>String(values[vars.indexOf(letters[i])]));
  const check = new Function('A','B','C','D','return '+lines.join(' && ')
    .replaceAll('×','*').replaceAll('−','-').replaceAll('=','==='));
  assert(check(...key.map(Number)));
  let count = 0;
  for(let w=1;w<=20;w++) for(let x=1;x<=20;x++)
    for(let y=1;y<=20;y++) for(let z=1;z<=20;z++)
      if (check(w,x,y,z) && ++count>1) return equation(type);
  return {lines,key,steps:[why]};
}
const papers = range(5).map((_,p)=>[
  range(20).map(figure),
  shuffle(range(20).map(i=>equation((p*8+i)%systems.length))),
  range(20).map(latin)
]);
for (const [s, field] of ['frames','lines','grid'].entries()) {
  assert(distinct(papers.flatMap(p=>p[s].map(item=>JSON.stringify(item[field])))));
}
fs.writeFileSync(path.resolve(__dirname,'../data/dmat/core.js'),
  '// Generated by scripts/dmat-core.cjs\nconst dmatCore = '+JSON.stringify(papers)+';\n');

