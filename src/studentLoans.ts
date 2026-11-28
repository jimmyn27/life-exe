import type {Life} from './saves.ts';

export type StudentLoanStatus='Deferred'|'Repayment'|'Paid';
export type StudentLoan={schoolName:string;majorId:string;principal:number;balance:number;annualPayment:number;status:StudentLoanStatus;openedAge:number;repaymentStartAge?:number};

export const STUDENT_LOAN_ANNUAL_PAYMENT=15000;
export const createStudentLoan=(schoolName:string,majorId:string,total:number,age:number):StudentLoan=>({schoolName,majorId,principal:total,balance:total,annualPayment:STUDENT_LOAN_ANNUAL_PAYMENT,status:'Deferred',openedAge:age});
export const beginStudentLoanRepayment=(loan:StudentLoan|undefined,age:number):StudentLoan|undefined=>loan?.status==='Deferred'?{...loan,status:'Repayment',repaymentStartAge:age}:loan;
export function advanceStudentLoan(life:Life,universityEnded:boolean):{loan?:StudentLoan;payment:number}{
 let loan=universityEnded?beginStudentLoanRepayment(life.studentLoan,life.age+1):life.studentLoan;
 if(!loan||loan.status!=='Repayment'||loan.balance<=0)return {loan,payment:0};
 const payment=Math.min(loan.balance,loan.annualPayment),balance=Math.max(0,loan.balance-payment);
 loan={...loan,balance,status:balance===0?'Paid':'Repayment'};
 return {loan,payment};
}
