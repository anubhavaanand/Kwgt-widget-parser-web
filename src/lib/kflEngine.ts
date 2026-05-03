import { LayerModule, GlobalVar, PresetInfo } from '../types/kwgt';

export class KflEngine {
  globalsList: Record<string, GlobalVar> = {};
  systemInfo: Record<string, any> = {
    darkmode: 1,
    rwidth: 360,
    rheight: 640
  };

  constructor(globalsList?: Record<string, GlobalVar>, presetInfo?: PresetInfo) {
    if (globalsList) {
      this.globalsList = globalsList;
    }
    if (presetInfo) {
      this.systemInfo.rwidth = presetInfo.width || 360;
      this.systemInfo.rheight = presetInfo.height || 640;
    }
  }

  getGlobal(key: string): any {
    const keys = Object.keys(this.globalsList);
    const match = keys.find(k => k.toLowerCase() === key.toLowerCase());
    if (!match) return '';
    const g = this.globalsList[match];
    
    // Prefer formula if it exists, otherwise use static value
    if (g.global_formula) return this.evaluate(g.global_formula);
    if (g.value !== undefined) return g.value;
    return '';
  }

  evaluate(formula: string | undefined): string | number {
    if (!formula) return '';
    if (typeof formula !== 'string') return formula;

    if (!formula.includes('$')) {
      return formula;
    }

    const evaluatedString = formula.replace(/\$(.*?)\$/g, (_, innerFormula) => {
      let inner = innerFormula.trim();
      
      inner = inner.replace(/df\(hh\)/gi, () => {
        const h = new Date().getHours();
        return h < 10 ? '0' + h : h.toString();
      });
      inner = inner.replace(/df\(mm\)/gi, () => {
        const m = new Date().getMinutes();
        return m < 10 ? '0' + m : m.toString();
      });

      inner = inner.replace(/si\(darkmode\)/gi, () => this.systemInfo.darkmode.toString());
      inner = inner.replace(/si\(rwidth\)/gi, () => this.systemInfo.rwidth.toString());
      inner = inner.replace(/si\(rheight\)/gi, () => this.systemInfo.rheight.toString());
      
      inner = inner.replace(/gv\(([^)]+)\)/gi, (_, p1) => {
        return String(this.getGlobal(p1));
      });

      // Handle Color Edit (opacity/alpha logic) as a simple pass-through or basic implementation if needed. 
      // User hasn't asked for full ce() support but it might appear.

      const ifMatch = inner.match(/if\(([^,]+),([^,]+),([^)]+)\)/i);
      if (ifMatch) {
         let [_, cond, trueVal, falseVal] = ifMatch;
         let condEval = false;
         const operators = ['>=', '<=', '!=', '=', '>', '<'];
         let op = operators.find(o => cond.includes(o));
         
         if (op) {
            let [left, ...rest] = cond.split(op);
            let right = rest.join(op);
            left = left.trim();
            right = right.trim();
            const numL = parseFloat(left);
            const numR = parseFloat(right);
            const isNum = !isNaN(numL) && !isNaN(numR);
            
            if (op === '=') condEval = left === right;
            if (op === '!=') condEval = left !== right;
            if (op === '>') condEval = isNum ? numL > numR : left > right;
            if (op === '<') condEval = isNum ? numL < numR : left < right;
            if (op === '>=') condEval = isNum ? numL >= numR : left >= right;
            if (op === '<=') condEval = isNum ? numL <= numR : left <= right;
         }
         return condEval ? trueVal.trim() : falseVal.trim();
      }

      try {
         // evaluate if purely mathematical:
         let cleaned = inner.replace(/,/g, '');
         // handle basic math operators and ignore simple alpha text
         if (/^[0-9+\-*/().\s%]+$/.test(cleaned)) {
            const res = new Function(`return ${cleaned}`)();
            if (res !== undefined && !isNaN(res)) return res;
         }
      } catch(e) {}

      return inner;
    });

    if (!isNaN(Number(evaluatedString)) && evaluatedString.toString().trim() !== '') {
       return Number(evaluatedString);
    }
    return evaluatedString;
  }
  
  resolveProperty(module: LayerModule, propName: keyof LayerModule, defaultValue: any): any {
     const toggles = module.internal_toggles as Record<string, number> | undefined;
     const toggle = toggles ? toggles[propName] : undefined;

     // 10 = formula override
     if (toggle === 10) {
       const formulas = module.internal_formulas as Record<string, string>;
       if (formulas?.[propName]) {
          const result = this.evaluate(formulas[propName]);
          return result !== '' ? result : defaultValue;
       }
     } 
     // 100/20 = global override
     else if (toggle === 100 || toggle === 20 || toggle === 50) {
       const globalsMap = module.internal_globals as Record<string, string>;
       if (globalsMap?.[propName]) {
          const globalKey = globalsMap[propName];
          const gv = this.getGlobal(globalKey);
          return gv !== '' ? gv : defaultValue;
       }
     }

     // Fallback if no toggle is explicitly active or toggles are missing
     if (typeof toggle === 'undefined') {
       const formulas = module.internal_formulas as Record<string, string>;
       if (formulas?.[propName]) {
          const result = this.evaluate(formulas[propName]);
          return result !== '' ? result : defaultValue;
       }

       const globalsMap = module.internal_globals as Record<string, string>;
       if (globalsMap?.[propName]) {
          const globalKey = globalsMap[propName];
          const gv = this.getGlobal(globalKey);
          return gv !== '' ? gv : defaultValue;
       }
     }

     const val = module[propName] !== undefined ? module[propName] : defaultValue;
     return typeof val === 'string' ? this.evaluate(val) : val;
  }
}

