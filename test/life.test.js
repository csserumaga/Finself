const {test}=require('node:test');const assert=require('node:assert/strict');const l=require('../lib/life');
test('no recorded data means onboarding, not a zero allowance',()=>{const r=l.briefing({entry_count:'0'},[],null);assert.equal(r.daily,null);assert.equal(r.tasks.length,4)});
test('zero rate and accelerated repayment',()=>{const r=l.debt(l.debtInput({balance:'1000',payment:'200',extra:'100',rate:'0'}));assert.equal(r.base.months,5);assert.equal(r.accelerated.months,4);assert.equal(r.base.interest,0n)});
test('interest and partial final instalment',()=>{const r=l.amortize(1000n,600n,1200n);assert.equal(r.months,2);assert.equal(r.interest,14n);assert.equal(r.total,1014n)});
test('payment below interest is not a payoff projection',()=>assert.equal(l.amortize(100000n,500n,1200n).months,null));
test('rejects malformed input',()=>{for(const f of [{rate:'101'},{rate:'1.234'},{payment:'0'},{balance:'-1'},{extra:'1e3'}])assert.throws(()=>l.debtInput({balance:'1000',payment:'100',extra:'0',rate:'10',...f}))});
