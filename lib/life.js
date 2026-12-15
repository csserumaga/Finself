'use strict';
const budgets=require('./budget');
const bi=x=>BigInt(x??0);
function briefing(summary,accounts,budget){
 const hasTransactions=bi(summary.entry_count)>0n;
 const hasCash=accounts.some(a=>['cash','bank','mobile_money'].includes(a.kind));
 const r=budget?budgets.calculate(budget):null;
 const tasks=[];
 if(!hasCash)tasks.push({title:'Add cash, bank and mobile money balances',href:'/accounts',detail:'Your spending estimate needs recorded available money.'});
 if(!hasTransactions)tasks.push({title:'Record your first transaction',href:'/transactions',detail:'Build your financial history.'});
 if(!budget||!budget.plan)tasks.push({title:'Set your monthly plan',href:'/budget',detail:'Enter commitments, emergency reserves and your next income date.'});
 if(r&&budget.plan&&r.daily===null&&hasCash)tasks.push({title:'Review your spending plan',href:'/budget',detail:r.reason});
 if(r&&r.daily===0n)tasks.push({title:'Protect essentials before discretionary spending',href:'/budget',detail:r.reason});
 if(hasTransactions&&bi(summary.month_expense)>bi(summary.month_income))tasks.push({title:'Review recorded cash flow',href:'/transactions',detail:'Recorded expenses exceed recorded income this month; incomplete entries can affect this result.'});
 if(r)for(const c of r.categories.filter(c=>c.limit!==null&&c.spent>c.limit).slice(0,3))tasks.push({title:'Review spending in '+c.category,href:'/budget',detail:'Recorded spending exceeds the category limit.'});
 tasks.push({title:'Check your next financial goal',href:'/decision',detail:'Compare your current path with higher income and lower costs.'});
 return {daily:r?.daily??null,freeCash:r&&budget.plan&&hasCash?r.freeCash:null,daysPay:r&&budget.plan&&r.daysPay>0?r.daysPay:null,tasks:tasks.slice(0,5)};
}
function amount(v,label,min=0n){
 const s=String(v??'');if(!/^[0-9]{1,13}$/.test(s)||BigInt(s)<min||BigInt(s)>1000000000000n)throw Error(label+' must be a whole UGX amount between '+min+' and 1 trillion.');return BigInt(s);
}
function debtInput(f){
 const rate=String(f.rate??'');if(!/^\d{1,3}(\.\d{1,2})?$/.test(rate)||Number(rate)>100)throw Error('Enter a nominal annual interest rate between 0 and 100%, with at most two decimals.');
 const [whole,frac='']=rate.split('.');
 return {balance:amount(f.balance,'Outstanding principal',1n),payment:amount(f.payment,'Monthly repayment',1n),extra:amount(f.extra,'Extra monthly repayment'),rateBps:BigInt(whole)*100n+BigInt(frac.padEnd(2,'0')||'0')};
}
function amortize(balance,payment,rateBps){
 let left=balance,totalInterest=0n;
 for(let month=1;month<=600;month++){
  const interest=(left*rateBps+60000n)/120000n;
  if(payment<=interest)return {months:null,interest:null,total:null,reason:'Payment does not reduce principal'};
  const due=left+interest,paid=payment<due?payment:due;
  left=due-paid;totalInterest+=interest;
  if(left===0n)return {months:month,interest:totalInterest,total:balance+totalInterest,reason:''};
 }
 return {months:null,interest:null,total:null,reason:'Longer than 50 years at this rate'};
}
function debt(p){return {base:amortize(p.balance,p.payment,p.rateBps),accelerated:amortize(p.balance,p.payment+p.extra,p.rateBps)}}
module.exports={briefing,debtInput,amortize,debt};
