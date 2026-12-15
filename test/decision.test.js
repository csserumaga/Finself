'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {validate,calculate}=require('../lib/decision');
const form={goal:'Car',target:'25000000',saved:'0',income:'1500000',expenses:'1200000',extra:'500000',cut:'200000',deadline_months:'24'};
test('four scenarios, whole-month rounding and deadline gap',()=>{
 const r=calculate(validate(form));
 assert.equal(r.required,1041667n);
 assert.deepEqual(r.scenarios.map(x=>x.months),[84n,32n,50n,25n]);
 assert.equal(r.scenarios[3].gap,41667n);
 assert.equal(r.scenarios[3].meetsDeadline,false);
});
test('deficit is not savings; gap includes deficit',()=>{
 const r=calculate(validate({...form,income:'100',expenses:'200',extra:'0',cut:'0'}));
 assert.equal(r.scenarios[0].months,null);
 assert.equal(r.scenarios[0].gap,r.required+100n);
});
test('fully funded target needs no further saving',()=>{
 const r=calculate(validate({...form,saved:'26000000'}));
 assert.equal(r.remaining,0n);assert.equal(r.required,0n);
 assert.equal(r.scenarios[0].months,0n);
});
test('existing dedicated savings reduce the amount needed',()=>{
 const r=calculate(validate({...form,saved:'1000000'}));
 assert.equal(r.remaining,24000000n);assert.equal(r.scenarios[3].months,24n);assert.equal(r.scenarios[3].meetsDeadline,true);
});
test('rejects invalid money, deadline and expense cut',()=>{
 for(const f of [{target:'0'},{income:'1.5'},{saved:'-1'},{deadline_months:'0'},{deadline_months:'601'},{cut:'1200001'},{goal:' '},{extra:'1000000000001'}])assert.throws(()=>validate({...form,...f}));
});
