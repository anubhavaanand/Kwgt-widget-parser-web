import { LayerModule, GlobalVar } from '../types/kwgt';

export class KflEngine {
  globals: Record<string, any> = {};
  systemInfo: Record<string, any> = {
    darkmode: 0,
    rwidth: 360,
    rheight: 640
  };

  constructor(globalsList?: Record<string, GlobalVar>) {
    if (globalsList) {
      for (const [key, global] of Object.entries(globalsList)) {
        if (global.value !== undefined) {
          this.globals[key] = global.value;
        } else if (global.global_formula) {
           this.globals[key] = this.evaluate(global.global_formula);
        }
      }
    }
  }

  evaluate(formula: string | undefined): string | number {
    if (!formula) return '';
    if (!formula.startsWith('$') || !formula.endsWith('$')) {
      return formula;
    }
    
    let inner = formula.substring(1, formula.length - 1).trim();

    inner = inner.replace(/df\(hh\)/g, () => {
      const h = new Date().getHours();
      return h < 10 ? '0' + h : h.toString();
    });
    inner = inner.replace(/df\(mm\)/g, () => {
      const m = new Date().getMinutes();
      return m < 10 ? '0' + m : m.toString();
    });

    inner = inner.replace(/si\(darkmode\)/g, () => this.systemInfo.darkmode.toString());
    
    inner = inner.replace(/gv\(([^)]+)\)/g, (_, p1) => {
      return this.globals[p1] !== undefined ? this.globals[p1] : '';
    });

    const ifMatch = inner.match(/if\(([^,]+),([^,]+),([^)]+)\)/);
    if (ifMatch) {
       let [_, cond, trueVal, falseVal] = ifMatch;
       let condEval = false;
       if (cond.includes('=')) {
          let [left, right] = cond.split('=');
          left = left.trim();
          right = right.trim();
          condEval = left === right; 
       }
       return condEval ? trueVal.trim() : falseVal.trim();
    }

    try {
       if (/^[0-9+\-*/().\s]+$/.test(inner)) {
          return new Function(`return ${inner}`)();
       }
    } catch(e) {}

    return inner;
  }
  
  resolveProperty(module: LayerModule, propName: keyof LayerModule, defaultValue: any): any {
     const formulas = module.internal_formulas as Record<string, string>;
     if (formulas && formulas[propName]) {
        const result = this.evaluate(formulas[propName]);
        if (!isNaN(Number(result)) && result !== '') return Number(result);
        return result;
     }

     const globalsMap = module.internal_globals as Record<string, string>;
     if (globalsMap && globalsMap[propName]) {
        const globalKey = globalsMap[propName];
        return this.globals[globalKey] !== undefined ? this.globals[globalKey] : defaultValue;
     }

     return module[propName] !== undefined ? module[propName] : defaultValue;
  }
}
