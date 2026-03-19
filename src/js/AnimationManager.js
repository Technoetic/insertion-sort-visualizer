/**
 * AnimationManager - 삽입정렬 애니메이션 재생 제어 클래스
 * Timeout 기반 step-by-step 재생
 */
export class AnimationManager {
	// 속도 레벨 → 지연시간(ms) 매핑
	static SPEED_MAP = [1200, 800, 500, 300, 150];

	constructor(insertionSort, visualizer) {
		this._sort = insertionSort;
		this._viz = visualizer;
		this._timer = null;
		this._playing = false;
		this._speedLevel = 2; // 기본: 500ms (인덱스 2)
		this._onStepCallbacks = [];
		this._onCompleteCallbacks = [];
		this._onStateChangeCallbacks = [];
	}

	get isPlaying() {
		return this._playing;
	}
	get speedLevel() {
		return this._speedLevel;
	}

	/** 재생 시작 */
	play() {
		if (this._playing) return;
		if (this._sort.isComplete()) return;

		this._playing = true;
		this._notifyStateChange();
		this._tick();
	}

	/** 일시 정지 */
	pause() {
		this._playing = false;
		clearTimeout(this._timer);
		this._timer = null;
		this._notifyStateChange();
	}

	/** 재생/일시정지 토글 */
	togglePlay() {
		if (this._playing) this.pause();
		else this.play();
	}

	/** 다음 단계 */
	stepForward() {
		if (this._sort.isComplete()) return;
		this.pause();
		const state = this._sort.nextStep();
		this._viz.render(state);
		this._notifyStep(state);
		this._notifyStateChange();
	}

	/** 이전 단계 */
	stepBackward() {
		if (!this._sort.hasPrev()) return;
		this.pause();
		const state = this._sort.prevStep();
		this._viz.render(state);
		this._notifyStep(state);
		this._notifyStateChange();
	}

	/** 처음으로 */
	toStart() {
		this.pause();
		const state = this._sort.reset();
		this._viz.render(state);
		this._notifyStep(state);
		this._notifyStateChange();
	}

	/** 끝으로 */
	toEnd() {
		this.pause();
		const state = this._sort.toEnd();
		this._viz.render(state);
		this._notifyStep(state);
		this._notifyStateChange();
		if (this._sort.isComplete()) {
			this._notifyComplete();
		}
	}

	/** 속도 설정 (1-5) */
	setSpeed(level) {
		this._speedLevel = Math.max(1, Math.min(5, level));
	}

	get delay() {
		return AnimationManager.SPEED_MAP[this._speedLevel - 1] ?? 500;
	}

	// ── 이벤트 등록 ──
	onStep(cb) {
		this._onStepCallbacks.push(cb);
	}
	onComplete(cb) {
		this._onCompleteCallbacks.push(cb);
	}
	onStateChange(cb) {
		this._onStateChangeCallbacks.push(cb);
	}

	// ── 내부 ──
	_tick() {
		if (!this._playing) return;
		if (this._sort.isComplete()) {
			this._playing = false;
			this._notifyStateChange();
			this._notifyComplete();
			return;
		}

		const state = this._sort.nextStep();
		this._viz.render(state);
		this._notifyStep(state);
		this._notifyStateChange();

		if (!this._sort.isComplete()) {
			this._timer = setTimeout(() => this._tick(), this.delay);
		} else {
			this._playing = false;
			this._notifyStateChange();
			this._notifyComplete();
		}
	}

	_notifyStep(state) {
		for (const cb of this._onStepCallbacks) cb(state);
	}

	_notifyComplete() {
		const barCount = this._viz.getBarCount();
		this._viz.animateComplete();
		// 완료 애니메이션 총 시간: 막대 수 * 60ms(순차) + 500ms(pulse) + 200ms(여유)
		const animDuration = barCount * 60 + 500 + 200;
		setTimeout(() => {
			for (const cb of this._onCompleteCallbacks) cb();
		}, animDuration);
	}

	_notifyStateChange() {
		const info = {
			playing: this._playing,
			hasNext: this._sort.hasNext(),
			hasPrev: this._sort.hasPrev(),
			isComplete: this._sort.isComplete(),
			stepInfo: this._sort.getStepInfo(),
		};
		for (const cb of this._onStateChangeCallbacks) cb(info);
	}

	/** 초기 상태 렌더링 (콜백 등록 후 호출) */
	renderInitial() {
		const state = this._sort.current();
		this._viz.render(state);
		this._notifyStep(state);
		this._notifyStateChange();
	}
}
