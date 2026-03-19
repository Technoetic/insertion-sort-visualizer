import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { AnimationManager } from '../src/js/AnimationManager.js';
import { InsertionSort } from '../src/js/InsertionSort.js';

// Visualizer mock
function makeViz() {
  return { render: vi.fn(), animateComplete: vi.fn() };
}

describe('AnimationManager', () => {
  let sort, viz, anim;

  beforeEach(() => {
    vi.useFakeTimers();
    sort = new InsertionSort([3, 1, 2]);
    viz = makeViz();
    anim = new AnimationManager(sort, viz);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('static SPEED_MAP', () => {
    it('5개 속도 레벨을 가진다', () => {
      expect(AnimationManager.SPEED_MAP).toHaveLength(5);
    });
    it('내림차순 속도 (느림→빠름)', () => {
      const map = AnimationManager.SPEED_MAP;
      expect(map[0]).toBeGreaterThan(map[4]);
    });
  });

  describe('초기 상태', () => {
    it('isPlaying이 false', () => {
      expect(anim.isPlaying).toBe(false);
    });
    it('speedLevel 기본값 2', () => {
      expect(anim.speedLevel).toBe(2);
    });
    it('delay는 SPEED_MAP[1]과 같다', () => {
      expect(anim.delay).toBe(AnimationManager.SPEED_MAP[1]);
    });
  });

  describe('play()', () => {
    it('play() 후 isPlaying이 true', () => {
      anim.play();
      expect(anim.isPlaying).toBe(true);
    });
    it('이미 재생 중일 때 중복 play() 무시', () => {
      anim.play();
      const stateChangeSpy = vi.fn();
      anim.onStateChange(stateChangeSpy);
      anim.play(); // 두 번째 play
      expect(stateChangeSpy).not.toHaveBeenCalled();
    });
    it('완료 상태에서 play() 무시', () => {
      sort.toEnd();
      anim.play();
      expect(anim.isPlaying).toBe(false);
    });
  });

  describe('pause()', () => {
    it('pause() 후 isPlaying이 false', () => {
      anim.play();
      anim.pause();
      expect(anim.isPlaying).toBe(false);
    });
  });

  describe('togglePlay()', () => {
    it('재생 중이 아닐 때 togglePlay() → 재생', () => {
      anim.togglePlay();
      expect(anim.isPlaying).toBe(true);
    });
    it('재생 중일 때 togglePlay() → 정지', () => {
      anim.play();
      anim.togglePlay();
      expect(anim.isPlaying).toBe(false);
    });
  });

  describe('stepForward()', () => {
    it('viz.render() 호출', () => {
      anim.stepForward();
      expect(viz.render).toHaveBeenCalledTimes(1);
    });
    it('완료 상태에서 stepForward() → render 안 함', () => {
      sort.toEnd();
      anim.stepForward();
      expect(viz.render).not.toHaveBeenCalled();
    });
  });

  describe('stepBackward()', () => {
    it('처음 상태에서 stepBackward() → render 안 함', () => {
      anim.stepBackward();
      expect(viz.render).not.toHaveBeenCalled();
    });
    it('한 단계 앞으로 간 후 stepBackward() → render 호출', () => {
      anim.stepForward(); // index -1 → 0
      anim.stepForward(); // index 0 → 1, hasPrev() = true
      viz.render.mockClear();
      anim.stepBackward();
      expect(viz.render).toHaveBeenCalledTimes(1);
    });
  });

  describe('toStart()', () => {
    it('toStart() 후 viz.render() 호출', () => {
      anim.stepForward();
      viz.render.mockClear();
      anim.toStart();
      expect(viz.render).toHaveBeenCalledTimes(1);
    });
    it('toStart() 후 hasPrev가 false', () => {
      anim.stepForward();
      anim.toStart();
      expect(sort.hasPrev()).toBe(false);
    });
  });

  describe('toEnd()', () => {
    it('toEnd() 후 isComplete', () => {
      anim.toEnd();
      expect(sort.isComplete()).toBe(true);
    });
    it('toEnd() 시 viz.render() 호출', () => {
      anim.toEnd();
      expect(viz.render).toHaveBeenCalled();
    });
  });

  describe('setSpeed()', () => {
    it('유효 범위 내 속도 설정', () => {
      anim.setSpeed(4);
      expect(anim.speedLevel).toBe(4);
    });
    it('0 이하 → 1로 클램프', () => {
      anim.setSpeed(0);
      expect(anim.speedLevel).toBe(1);
    });
    it('6 이상 → 5로 클램프', () => {
      anim.setSpeed(6);
      expect(anim.speedLevel).toBe(5);
    });
    it('속도 변경 후 delay가 달라진다', () => {
      const before = anim.delay;
      anim.setSpeed(5);
      const after = anim.delay;
      expect(after).not.toBe(before);
    });
  });

  describe('onStep 콜백', () => {
    it('stepForward() 시 onStep 콜백 호출', () => {
      const cb = vi.fn();
      anim.onStep(cb);
      anim.stepForward();
      expect(cb).toHaveBeenCalledTimes(1);
    });
    it('콜백에 state 객체 전달', () => {
      const cb = vi.fn();
      anim.onStep(cb);
      anim.stepForward();
      expect(cb.mock.calls[0][0]).toHaveProperty('array');
    });
  });

  describe('onStateChange 콜백', () => {
    it('play() 시 onStateChange 호출', () => {
      const cb = vi.fn();
      anim.onStateChange(cb);
      anim.play();
      expect(cb).toHaveBeenCalled();
    });
    it('콜백에 playing/hasNext/hasPrev/isComplete/stepInfo 포함', () => {
      const cb = vi.fn();
      anim.onStateChange(cb);
      anim.pause();
      const arg = cb.mock.calls[0][0];
      expect(arg).toHaveProperty('playing');
      expect(arg).toHaveProperty('hasNext');
      expect(arg).toHaveProperty('hasPrev');
      expect(arg).toHaveProperty('isComplete');
      expect(arg).toHaveProperty('stepInfo');
    });
  });

  describe('onComplete 콜백', () => {
    it('toEnd() 후 onComplete 콜백 호출 (800ms 후)', () => {
      const cb = vi.fn();
      anim.onComplete(cb);
      anim.toEnd();
      expect(cb).not.toHaveBeenCalled(); // 아직 안 호출
      vi.advanceTimersByTime(800);
      expect(cb).toHaveBeenCalledTimes(1);
    });
  });

  describe('renderInitial()', () => {
    it('viz.render() 호출', () => {
      anim.renderInitial();
      expect(viz.render).toHaveBeenCalledTimes(1);
    });
    it('onStep 콜백 호출', () => {
      const cb = vi.fn();
      anim.onStep(cb);
      anim.renderInitial();
      expect(cb).toHaveBeenCalledTimes(1);
    });
  });

  describe('자동 재생 tick', () => {
    it('play() 후 타이머 경과 시 추가 단계 렌더', () => {
      anim.play(); // _tick() 즉시 첫 render
      const callsAfterPlay = viz.render.mock.calls.length;
      vi.advanceTimersByTime(anim.delay + 100);
      expect(viz.render.mock.calls.length).toBeGreaterThan(callsAfterPlay);
    });
  });

  describe('통합: play() + onStep + onComplete 흐름', () => {
    it('play() 후 타이머 경과 시 onStep 콜백 호출', () => {
      const stepCb = vi.fn();
      anim.onStep(stepCb);
      anim.play();
      const callsAfterPlay = stepCb.mock.calls.length;
      vi.advanceTimersByTime(anim.delay + 100);
      expect(stepCb.mock.calls.length).toBeGreaterThan(callsAfterPlay);
    });

    it('play() 자동 완료 시 animateComplete 호출', () => {
      // [3,1,2]를 끝까지 자동 재생
      anim.play();
      vi.advanceTimersByTime(anim.delay * 100); // 충분히 진행
      expect(viz.animateComplete).toHaveBeenCalled();
    });

    it('play() 자동 완료 후 onComplete 콜백 호출', () => {
      const completeCb = vi.fn();
      anim.onComplete(completeCb);
      anim.play();
      vi.advanceTimersByTime(anim.delay * 100 + 800);
      expect(completeCb).toHaveBeenCalledTimes(1);
    });
  });
});
