import { useMemo } from "react";
export function qrCells(text:string){ let h=2166136261; for(let i=0;i<text.length;i++){h^=text.charCodeAt(i); h=Math.imul(h,16777619);} const size=25; const cells:boolean[]=[]; for(let i=0;i<size*size;i++){h=Math.imul(h^(i*31+7),16777619); cells.push(((h>>>8)%100)<46);} return {size,cells}; }
