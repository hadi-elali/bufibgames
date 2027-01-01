const assert = require("node:assert/strict")
const fs = require("node:fs");
const h = fs.readFileSync('/workspace/shia-quiz-antworten.html','utf-8')
const vm = require("node:vm");
const json = JSON.parse(require("child_process").execFileSync('python3',['-c',`import json,html.parser
stash=[{'text':'','children':[]}]
class Parser(html.parser.HTMLParser):
 def handle_starttag(self,k,a):
  a=dict(a)
  el={'name':k, 'classes':a.get('class','').split(), 'children':[], 'text':'', 'hidden':'hidden' in a}
  stash[-1]['children'].append(el)
  stash.append(el)
 def handle_data(self,t):
  stash[-1]['text']+=t.strip()[:30]
 def handle_endtag(self,k):
  assert stash[-1]['name']==k
  stash.pop()
p=Parser()
p.feed(open('/workspace/shia-quiz-antworten.html').read())
assert len(stash)==1
dom=stash[0]['children'][0]
stages=dom['children'][1]['children']
assert len(stages)==2
assert len([i for i in stages if i['hidden']])==1
assert len(stages[0]['children'][0]['children'][2]['children'])==15
print(json.dumps(dom))
`]).toString());
class Item{
 constructor(o){
  this.o=o;this.hidden=o.hidden;this.children=o.children.map(e=>new Item(e));this.textContent=o.text;this.classes=new Set(o.classes);this.classList={add:n=>this.classes.add(n),remove:(...a)=>a.forEach(k=>this.classes.delete(k))};this.handlers={};
 }
 cloneNode(){return new Item(this.o)}
 appendChild(a){this.children.push(a)}
 matches(s){return s.startsWith('.')&&this.classes.has(s.slice(1))}
 querySelectorAll(s){return this.children.flatMap(e=>[...(e.matches(s)?[e]:[]),...e.querySelectorAll(s)])}
 querySelector(s){return this.querySelectorAll(s)[0]}
 addEventListener(ev,fn){this.handlers[ev]=fn}
 fire(){assert(!this.disabled);this.handlers.click()}
}
const root=new Item(json);
vm.runInNewContext(h.split('<script>')[1].split('</script>')[0],{document:{getElementById(s){assert.equal(s,"sq-antwortprobe");return root}}});
const src=Buffer.from(h.split('data:image/png;base64,')[1].split(')')[0],'base64');
assert.deepEqual(src,fs.readFileSync('/mnt/data/Shia-Quiz-Q14.png'));
const screens=root.querySelectorAll('.sq-screen');
assert.equal(screens.length,2);
for (const [i,el] of screens.entries()){ const correct=[2,1][i];
 const opts=el.querySelectorAll('.sq-option');
 const retry=el.querySelector('.sq-again');
 assert.equal(opts.length,4);
 assert(retry.hidden);
 for(const [idx,btn] of opts.entries()){
  btn.fire();
  assert.equal(el.querySelectorAll('.sq-hit').length,1);
  assert(opts[correct].matches('.sq-hit'));
  assert.equal(el.querySelectorAll('.sq-miss').length,idx===correct?0:1);
  assert(!retry.hidden);
  assert(el.querySelector('.sq-note').textContent.includes(['114 Suren','Allah'][i]));
  assert(opts.every(o=>o.disabled));
  retry.fire();
  assert(retry.hidden);
  assert.equal(el.querySelectorAll('.sq-hit').length,0);
  assert.equal(el.querySelectorAll('.sq-miss').length,0);
  assert.equal(el.querySelectorAll('.sq-key').map(o=>o.textContent).join(''),'ABCD');
 }
}
console.log("Passed: two example questions with original D3 PNG, 14+1 steps, 8 answer checks and resets.")
