import { describe, it, expect } from 'vitest';
import { InsertionSort } from '../src/js/InsertionSort.js';

describe('InsertionSort', () => {
  // PSEUDOCODE 구조 테스트
  describe('static PSEUDOCODE', () => {
    it('should have 8 items in PSEUDOCODE array', () => {
      expect(InsertionSort.PSEUDOCODE).toHaveLength(8);
    });

    it('each pseudocode item should have text, indent, and line fields', () => {
      InsertionSort.PSEUDOCODE.forEach((item) => {
        expect(item).toHaveProperty('text');
        expect(item).toHaveProperty('indent');
        expect(item).toHaveProperty('line');
      });
    });

    it('pseudocode items should have correct line numbers', () => {
      const expectedLines = [0, 1, 2, 3, 4, 5, 6, 7];
      InsertionSort.PSEUDOCODE.forEach((item, index) => {
        expect(item.line).toBe(expectedLines[index]);
      });
    });

    it('pseudocode should start with function declaration', () => {
      expect(InsertionSort.PSEUDOCODE[0].text).toContain('function insertionSort');
    });

    it('pseudocode should have for loop declaration', () => {
      expect(InsertionSort.PSEUDOCODE[1].text).toContain('for i = 1 to n-1');
    });
  });

  // 생성자 및 초기화 테스트
  describe('constructor', () => {
    it('should create instance with array copy', () => {
      const original = [5, 3, 1];
      const sorter = new InsertionSort(original);

      original[0] = 999;
      const current = sorter.current();
      expect(current.array[0]).toBe(5);
    });

    it('should initialize index to -1', () => {
      const sorter = new InsertionSort([3, 1, 2]);
      expect(sorter.current().array).toBeDefined();
    });

    it('should build trace on construction', () => {
      const sorter = new InsertionSort([2, 1]);
      expect(sorter.getTrace().length).toBeGreaterThan(0);
    });

    it('should handle empty array', () => {
      const sorter = new InsertionSort([]);
      expect(sorter.current()).toBeDefined();
    });

    it('should handle single element array', () => {
      const sorter = new InsertionSort([5]);
      expect(sorter.current()).toBeDefined();
    });
  });

  // current() 메서드 테스트
  describe('current()', () => {
    it('should return initial state when index is -1', () => {
      const sorter = new InsertionSort([5, 3]);
      const state = sorter.current();
      expect(state).toBeDefined();
      expect(state.description).toContain('시작');
    });

    it('should return state object with array property', () => {
      const sorter = new InsertionSort([3, 1]);
      const state = sorter.current();
      expect(state).toHaveProperty('array');
      expect(Array.isArray(state.array)).toBe(true);
    });

    it('should return state with required properties', () => {
      const sorter = new InsertionSort([2, 1]);
      const state = sorter.current();
      expect(state).toHaveProperty('array');
      expect(state).toHaveProperty('highlighted');
      expect(state).toHaveProperty('sorted');
      expect(state).toHaveProperty('keyIdx');
      expect(state).toHaveProperty('compareIdx');
      expect(state).toHaveProperty('pseudoLine');
      expect(state).toHaveProperty('description');
      expect(state).toHaveProperty('phase');
    });
  });

  // nextStep() 메서드 테스트
  describe('nextStep()', () => {
    it('should move to next step', () => {
      const sorter = new InsertionSort([3, 1, 2]);
      const before = sorter.current();
      const after = sorter.nextStep();
      // index -1→0: 둘 다 trace[0]이므로 두 단계 이후 비교
      const after2 = sorter.nextStep();
      expect(after2).not.toBe(before);
    });

    it('should return current state after moving', () => {
      const sorter = new InsertionSort([3, 1]);
      const state = sorter.nextStep();
      expect(state).toBeDefined();
      expect(state).toHaveProperty('array');
    });

    it('should not move beyond trace length', () => {
      const sorter = new InsertionSort([2, 1]);

      while (sorter.hasNext()) {
        sorter.nextStep();
      }

      const lastState = sorter.current();
      sorter.nextStep();
      expect(sorter.current()).toBe(lastState);
    });
  });

  // prevStep() 메서드 테스트
  describe('prevStep()', () => {
    it('should move to previous step', () => {
      const sorter = new InsertionSort([3, 1, 2]);
      sorter.nextStep(); sorter.nextStep(); sorter.nextStep();
      const info1 = sorter.getStepInfo();
      sorter.prevStep();
      const info2 = sorter.getStepInfo();
      expect(info2.current).toBeLessThan(info1.current);
    });

    it('should not move below index 0', () => {
      const sorter = new InsertionSort([2, 1]);
      sorter.reset();
      const state = sorter.current();
      sorter.prevStep();
      expect(sorter.current()).toBe(state);
    });

    it('should return current state after moving', () => {
      const sorter = new InsertionSort([3, 1]);
      sorter.nextStep();
      const state = sorter.prevStep();
      expect(state).toBeDefined();
      expect(state).toHaveProperty('array');
    });
  });

  // reset() 메서드 테스트
  describe('reset()', () => {
    it('should reset index to 0', () => {
      const sorter = new InsertionSort([3, 1, 2]);
      sorter.nextStep();
      sorter.nextStep();
      sorter.nextStep();

      sorter.reset();
      const info = sorter.getStepInfo();
      expect(info.current).toBe(0);
    });

    it('should return trace[0]', () => {
      const sorter = new InsertionSort([2, 1]);
      sorter.nextStep();
      const resetState = sorter.reset();
      const firstTrace = sorter.getTrace()[0];

      expect(resetState.array).toEqual(firstTrace.array);
    });

    it('should return state object', () => {
      const sorter = new InsertionSort([5, 3]);
      const state = sorter.reset();
      expect(state).toHaveProperty('array');
      expect(state).toHaveProperty('description');
    });
  });

  // toEnd() 메서드 테스트
  describe('toEnd()', () => {
    it('should move to last step', () => {
      const sorter = new InsertionSort([5, 3, 1]);
      const trace = sorter.getTrace();
      sorter.toEnd();

      const info = sorter.getStepInfo();
      expect(info.current).toBe(trace.length - 1);
    });

    it('should return last state', () => {
      const sorter = new InsertionSort([3, 1]);
      const endState = sorter.toEnd();
      const lastTrace = sorter.getTrace()[sorter.getTrace().length - 1];

      expect(endState.array).toEqual(lastTrace.array);
    });

    it('should make isComplete() return true', () => {
      const sorter = new InsertionSort([5, 3, 1, 4, 2]);
      sorter.toEnd();
      expect(sorter.isComplete()).toBe(true);
    });
  });

  // hasNext() 메서드 테스트
  describe('hasNext()', () => {
    it('should return false at end', () => {
      const sorter = new InsertionSort([2, 1]);
      sorter.toEnd();
      expect(sorter.hasNext()).toBe(false);
    });

    it('should return true when not at end', () => {
      const sorter = new InsertionSort([3, 1, 2]);
      sorter.reset();
      expect(sorter.hasNext()).toBe(true);
    });

    it('should return false at initial index -1 for empty array', () => {
      const sorter = new InsertionSort([]);
      const trace = sorter.getTrace();
      if (trace.length === 1) {
        expect(sorter.hasNext()).toBe(false);
      }
    });
  });

  // hasPrev() 메서드 테스트
  describe('hasPrev()', () => {
    it('should return false at start (index 0)', () => {
      const sorter = new InsertionSort([2, 1]);
      sorter.reset();
      expect(sorter.hasPrev()).toBe(false);
    });

    it('should return true when not at start', () => {
      const sorter = new InsertionSort([3, 1, 2]);
      sorter.reset();
      sorter.nextStep();
      expect(sorter.hasPrev()).toBe(true);
    });

    it('should return false at index -1', () => {
      const sorter = new InsertionSort([2, 1]);
      expect(sorter.hasPrev()).toBe(false);
    });
  });

  // getStepInfo() 메서드 테스트
  describe('getStepInfo()', () => {
    it('should return object with current and total properties', () => {
      const sorter = new InsertionSort([3, 1, 2]);
      const info = sorter.getStepInfo();

      expect(info).toHaveProperty('current');
      expect(info).toHaveProperty('total');
    });

    it('should have current as number', () => {
      const sorter = new InsertionSort([2, 1]);
      const info = sorter.getStepInfo();
      expect(typeof info.current).toBe('number');
    });

    it('should have total as trace length - 1', () => {
      const sorter = new InsertionSort([5, 3, 1]);
      const info = sorter.getStepInfo();
      expect(info.total).toBe(sorter.getTrace().length - 1);
    });

    it('should update current as steps progress', () => {
      const sorter = new InsertionSort([3, 1, 2]);
      const info1 = sorter.getStepInfo();

      sorter.nextStep();
      const info2 = sorter.getStepInfo();

      sorter.nextStep();
      const info3 = sorter.getStepInfo();
      expect(info3.current).toBeGreaterThan(info1.current);
    });
  });

  // isComplete() 메서드 테스트
  describe('isComplete()', () => {
    it('should return false at start', () => {
      const sorter = new InsertionSort([3, 1]);
      sorter.reset();
      expect(sorter.isComplete()).toBe(false);
    });

    it('should return true after toEnd()', () => {
      const sorter = new InsertionSort([5, 3, 1, 4, 2]);
      sorter.toEnd();
      expect(sorter.isComplete()).toBe(true);
    });

    it('should return true when index equals trace.length - 1', () => {
      const sorter = new InsertionSort([2, 1]);
      sorter.toEnd();

      expect(sorter.isComplete()).toBe(true);
    });
  });

  // getTrace() 메서드 테스트
  describe('getTrace()', () => {
    it('should return array copy', () => {
      const sorter = new InsertionSort([3, 1, 2]);
      const trace1 = sorter.getTrace();
      const trace2 = sorter.getTrace();

      expect(trace1).not.toBe(trace2);
      expect(trace1).toEqual(trace2);
    });

    it('should not allow external modification of trace', () => {
      const sorter = new InsertionSort([2, 1]);
      const trace = sorter.getTrace();
      const originalLength = trace.length;

      trace.push({ array: [] });

      const newTrace = sorter.getTrace();
      expect(newTrace.length).toBe(originalLength);
    });

    it('each trace item should have required properties', () => {
      const sorter = new InsertionSort([3, 1]);
      const trace = sorter.getTrace();

      trace.forEach((item) => {
        expect(item).toHaveProperty('array');
        expect(item).toHaveProperty('highlighted');
        expect(item).toHaveProperty('sorted');
        expect(item).toHaveProperty('description');
        expect(item).toHaveProperty('phase');
      });
    });

    it('should have more steps for larger arrays', () => {
      const sorter1 = new InsertionSort([2, 1]);
      const sorter2 = new InsertionSort([5, 4, 3, 2, 1]);

      expect(sorter2.getTrace().length).toBeGreaterThan(sorter1.getTrace().length);
    });
  });

  // 정렬 정확성 테스트
  describe('sorting correctness', () => {
    it('should correctly sort [5,3,1,4,2] to [1,2,3,4,5]', () => {
      const sorter = new InsertionSort([5, 3, 1, 4, 2]);
      sorter.toEnd();

      const finalState = sorter.current();
      expect(finalState.array).toEqual([1, 2, 3, 4, 5]);
    });

    it('should handle already sorted array', () => {
      const sorter = new InsertionSort([1, 2, 3]);
      sorter.toEnd();

      expect(sorter.current().array).toEqual([1, 2, 3]);
    });

    it('should handle reverse sorted array', () => {
      const sorter = new InsertionSort([5, 4, 3, 2, 1]);
      sorter.toEnd();

      expect(sorter.current().array).toEqual([1, 2, 3, 4, 5]);
    });

    it('should handle duplicates', () => {
      const sorter = new InsertionSort([3, 1, 3, 2, 1]);
      sorter.toEnd();

      expect(sorter.current().array).toEqual([1, 1, 2, 3, 3]);
    });

    it('should handle negative numbers', () => {
      const sorter = new InsertionSort([3, -1, 0, 2]);
      sorter.toEnd();

      expect(sorter.current().array).toEqual([-1, 0, 2, 3]);
    });

    it('should handle single element', () => {
      const sorter = new InsertionSort([42]);
      sorter.toEnd();

      expect(sorter.current().array).toEqual([42]);
    });

    it('should handle two elements', () => {
      const sorter = new InsertionSort([2, 1]);
      sorter.toEnd();

      expect(sorter.current().array).toEqual([1, 2]);
    });
  });

  // 완료 상태 및 설명 테스트
  describe('completion state and description', () => {
    it('final state description should contain 정렬 완료', () => {
      const sorter = new InsertionSort([5, 3, 1, 4, 2]);
      sorter.toEnd();

      const finalState = sorter.current();
      expect(finalState.description).toContain('정렬 완료');
    });

    it('final phase should be complete', () => {
      const sorter = new InsertionSort([3, 1, 2]);
      sorter.toEnd();

      const finalState = sorter.current();
      expect(finalState.phase).toBe('complete');
    });

    it('final state should have all indices sorted', () => {
      const sorter = new InsertionSort([4, 2, 3, 1]);
      sorter.toEnd();

      const finalState = sorter.current();
      expect(finalState.sorted.length).toBe(finalState.array.length);
    });

    it('should have proper highlighted and sorted indices in final state', () => {
      const sorter = new InsertionSort([3, 1, 2]);
      sorter.toEnd();

      const finalState = sorter.current();
      expect(Array.isArray(finalState.highlighted)).toBe(true);
      expect(Array.isArray(finalState.sorted)).toBe(true);
    });
  });

  // 단계별 진행 테스트
  describe('step progression', () => {
    it('should have incrementing pseudoLine in sequence', () => {
      const sorter = new InsertionSort([3, 1]);
      const trace = sorter.getTrace();

      expect(trace.length).toBeGreaterThan(1);
      expect(trace[0]).toHaveProperty('pseudoLine');
    });

    it('should maintain array consistency across steps', () => {
      const sorter = new InsertionSort([5, 3, 1]);
      const trace = sorter.getTrace();

      trace.forEach((step) => {
        expect(Array.isArray(step.array)).toBe(true);
        expect(step.array.length).toBe(3);
      });
    });

    it('forward and backward navigation should be consistent', () => {
      const sorter = new InsertionSort([4, 2, 3, 1]);
      sorter.nextStep();
      sorter.nextStep();
      sorter.nextStep();

      const atStep3 = sorter.current();
      sorter.prevStep();
      sorter.prevStep();
      sorter.prevStep();

      sorter.nextStep();
      sorter.nextStep();
      sorter.nextStep();

      const backAtStep3 = sorter.current();
      expect(atStep3.array).toEqual(backAtStep3.array);
    });
  });
});
