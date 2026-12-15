import assert from 'node:assert/strict';
import {resizeView} from '../../resize-view.mjs';
const view = {width:1200,height:800,scrollX:0,scrollY:0,zoom:{value:1}};
const rect = () => [620,320,766,407];
const narrow = {...view,width:640};
function fresh() {
  const resize = resizeView();
  assert.equal(resize(view,rect),undefined);
  return resize;
}
const resize = fresh();
const pan = resize(narrow,rect);
assert.deepEqual(pan,{scrollX:-373});
assert.equal(resize({...narrow,...pan},rect),undefined);
assert.deepEqual(resize({...narrow,...pan,height:390},rect),{scrollY:-168.5});
for(const action of [{scrollX:1},{scrollY:2},{zoom:{value:1.1}}]){
  const manual=fresh();
  manual({...view,...action},rect);
  assert.equal(manual({...narrow,...action},rect),undefined);
  assert.equal(manual({...narrow,width:520},rect),undefined);
}
for(const bounds of [()=>null,()=>[0,0,1190,300],()=>[-5,0,770,300],()=>[1,1,20,20]]) {
  assert.equal(fresh()(narrow,bounds),undefined);
}
assert.equal(fresh()({...narrow,editingTextElement:{}},rect),undefined);
assert.equal(fresh()({...view,width:1400},rect),undefined);
assert.equal(fresh()({...view,width:0},rect),undefined);
console.log('PASS resize without changing manual pan, zoom, active editing or already cropped views');
