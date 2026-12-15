'use strict';
const MAX=1000000000000n;
function amount(v,label,minimum=0n){
  const s=String(v??'');
  if(!/^[0-9]{1,13}$/.test(s)||BigInt(s)<minimum||BigInt(s)>MAX)throw Error(label+' must be a whole UGX amount from '+minimum+' to 1 trillion.');
  return BigInt(s);
}
function validate(f){
  const name=String(f.goal??'').trim();
  if(!name||name.length>80)throw Error('Enter a goal name of 1 to 80 characters.');
  const months=String(f.deadline_months??'');
  if(!/^[0-9]{1,3}$/.test(months)||Number(months)<1||Number(months)>600)throw Error('Choose a deadline from 1 to 600 months.');
  const p={name,target:amount(f.target,'Goal cost',1n),saved:amount(f.saved,'Dedicated savings'),income:amount(f.income,'Monthly take-home income'),expenses:amount(f.expenses,'Monthly expenses'),extra:amount(f.extra,'Extra monthly net income'),cut:amount(f.cut,'Monthly expense reduction'),months:BigInt(months)};
  if(p.cut>p.expenses)throw Error('Expense reduction cannot exceed monthly expenses.');
  return p;
}
const ceil=(a,b)=>(a+b-1n)/b;
function calculate(p){
  const remaining=p.target>p.saved?p.target-p.saved:0n;
  const required=ceil(remaining,p.months);
  const scenarios=[['Current plan',p.income-p.expenses],['Increase income',p.income-p.expenses+p.extra],['Reduce expenses',p.income-p.expenses+p.cut],['Combined plan',p.income-p.expenses+p.extra+p.cut]].map(([name,surplus])=>{
    const contribution=surplus>0n?surplus:0n;
    return {name,surplus,months:remaining===0n?0n:contribution===0n?null:ceil(remaining,contribution),gap:remaining===0n?0n:required>surplus?required-surplus:0n,meetsDeadline:remaining===0n||contribution*p.months>=remaining};
  });
  return {remaining,required,scenarios};
}
module.exports={validate,calculate};
