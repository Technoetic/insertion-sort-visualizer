/**
 * UIController - DOM 이벤트 및 UI 업데이트 처리 클래스
 */
import { InsertionSort } from "./InsertionSort.js";

export class UIController {
	constructor(animationManager) {
		this._anim = animationManager;
		this._els = {};
		this._bound = false;
		this._maxProgress = 0;
	}

	/** DOM 요소 캐시 및 이벤트 바인딩 */
	/** 슈도코드 동적 렌더링 */
	renderPseudocode() {
		const list = document.getElementById("pseudocode-list");
		if (!list) return;
		list.innerHTML = "";
		InsertionSort.PSEUDOCODE.forEach(({ text, indent, line }) => {
			const li = document.createElement("li");
			li.className = `pseudocode-line${indent ? ` indent-${indent}` : ""}`;
			li.dataset.line = String(line);
			li.textContent = text;
			list.appendChild(li);
		});
		// 캐시 갱신
		this._els.pseudoLines = list.querySelectorAll(".pseudocode-line");
	}

	init() {
		this._els = {
			btnPlay: document.getElementById("btn-play"),
			btnPrev: document.getElementById("btn-prev"),
			btnNext: document.getElementById("btn-next"),
			btnToStart: document.getElementById("btn-to-start"),
			btnToEnd: document.getElementById("btn-to-end"),
			btnNewArray: document.getElementById("btn-new-array"),
			btnRestart: document.getElementById("btn-restart"),
			speedSlider: document.getElementById("speed-slider"),
			sizeSlider: document.getElementById("size-slider"),
			sizeValue: document.getElementById("size-value"),
			stepIndicator: document.getElementById("step-indicator"),
			descBox: document.getElementById("description-box"),
			pseudoLines: document.querySelectorAll(".pseudocode-line"),
			overlay: document.getElementById("completion-overlay"),
			progressBar: document.getElementById("progress-bar"),
			btnToggle: document.getElementById("btn-toggle-pseudo"),
			pseudoPanel: document.querySelector(".panel-pseudocode"),
		};

		this._bindEvents();
		this._bound = true;

		// 초기 상태 렌더링
		this._anim.onStateChange((s) => this._updateUI(s));
		this._anim.onStep((state) => this._updateStep(state));
		this._anim.onComplete(() => this._showOverlay());
	}

	_bindEvents() {
		const e = this._els;
		// 이전 리스너 제거: 버튼을 cloneNode로 교체
		const btns = ["btnPlay", "btnPrev", "btnNext", "btnToStart", "btnToEnd"];
		for (const key of btns) {
			if (e[key]) {
				const clone = e[key].cloneNode(true);
				e[key].replaceWith(clone);
				e[key] = clone;
			}
		}
		// 슬라이더도 교체
		for (const key of ["speedSlider", "sizeSlider"]) {
			if (e[key]) {
				const clone = e[key].cloneNode(true);
				e[key].replaceWith(clone);
				e[key] = clone;
			}
		}
		e.btnPlay.addEventListener("click", () => this._anim.togglePlay());
		e.btnPrev.addEventListener("click", () => this._anim.stepBackward());
		e.btnNext.addEventListener("click", () => this._anim.stepForward());
		e.btnToStart.addEventListener("click", () => this._anim.toStart());
		e.btnToEnd.addEventListener("click", () => this._anim.toEnd());
		e.speedSlider.addEventListener("input", (e) => {
			this._anim.setSpeed(parseInt(e.target.value, 10));
		});
		e.sizeSlider.addEventListener("input", (e) => {
			this._els.sizeValue.textContent = e.target.value;
		});
		// 모바일: 슈도코드 토글 버튼
		if (e.btnToggle) {
			if (window.innerWidth < 640) {
				e.pseudoPanel?.classList.add("collapsed");
				e.btnToggle.textContent = "▼";
				e.btnToggle.setAttribute("aria-expanded", "false");
			}
			e.btnToggle.addEventListener("click", () => {
				const isCollapsed = e.pseudoPanel.classList.toggle("collapsed");
				e.btnToggle.textContent = isCollapsed ? "▼" : "▲";
				e.btnToggle.setAttribute(
					"aria-expanded",
					isCollapsed ? "false" : "true",
				);
			});
		}
		// btnNewArray, btnRestart는 main.js에서 등록
	}

	/** 버튼/인디케이터 상태 업데이트 */
	_updateUI({ playing, hasNext, hasPrev, isComplete, stepInfo }) {
		const e = this._els;
		e.btnPlay.textContent = playing ? "⏸" : "▶";
		e.btnPlay.title = playing ? "일시정지" : "재생";
		e.btnPlay.disabled = isComplete && !playing;

		e.btnPrev.disabled = !hasPrev;
		e.btnNext.disabled = !hasNext;
		e.btnToStart.disabled = !hasPrev;
		e.btnToEnd.disabled = !hasNext;

		e.stepIndicator.textContent = `Step ${stepInfo.current} / ${stepInfo.total}`;
		// 진행률 바 업데이트
		if (e.progressBar && stepInfo.total > 0) {
			const pct = (stepInfo.current / stepInfo.total) * 100;
			if (pct > this._maxProgress) this._maxProgress = pct;
			e.progressBar.style.width = `${this._maxProgress}%`;
		}
	}

	/** 슈도코드 강조 + 설명 업데이트 */
	_updateStep(state) {
		// 슈도코드 라인 강조
		this._els.pseudoLines.forEach((line) => {
			const lineNum = parseInt(line.dataset.line, 10);
			line.classList.toggle("active", lineNum === state.pseudoLine);
		});

		// 설명 박스
		this._els.descBox.textContent = state.description;
	}

	_showOverlay() {
		this._els.overlay.classList.add("visible");
	}

	hideOverlay() {
		this._els.overlay.classList.remove("visible");
	}

	getNewArraySize() {
		return parseInt(this._els.sizeSlider.value, 10);
	}

	getSpeedLevel() {
		return parseInt(this._els.speedSlider.value, 10);
	}

	registerNewArrayBtn(cb) {
		const el = this._els.btnNewArray;
		if (el) {
			const clone = el.cloneNode(true);
			el.replaceWith(clone);
			this._els.btnNewArray = clone;
			clone.addEventListener("click", cb);
		}
	}

	registerRestartBtn(cb) {
		const el = this._els.btnRestart;
		if (el) {
			const clone = el.cloneNode(true);
			el.replaceWith(clone);
			this._els.btnRestart = clone;
			clone.addEventListener("click", cb);
		}
	}
}
