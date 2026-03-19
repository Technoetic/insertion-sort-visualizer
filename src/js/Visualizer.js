/**
 * Visualizer - SVG 기반 배열 시각화 클래스
 * 막대 그래프로 배열 상태를 렌더링
 * 상태별 색상: 정렬됨(초록), 키(주황), 비교(빨강), 이동(파랑), 기본(회색)
 */
export class Visualizer {
	constructor(svgElement) {
		this._svg = svgElement;
		this._completing = false;
		this._barWidth = 0;
		this._barGap = 4;
		this._maxBarHeight = 260;
		this._paddingX = 20;
		this._paddingY = 10;
		this._groups = []; // 재사용 그룹 캐시
	}

	/**
	 * 배열 상태를 SVG로 렌더링 (DOM 재사용으로 떨림 방지)
	 * @param {Object} state - InsertionSort에서 제공하는 단계 상태
	 */
	render(state) {
		if (this._completing) return;
		const { array, highlighted, sorted, keyIdx, compareIdx } = state;
		const n = array.length;
		const svgW = this._svg.viewBox.baseVal.width;
		const svgH = this._svg.viewBox.baseVal.height;

		// 막대 너비 계산
		this._barWidth = Math.floor(
			(svgW - this._paddingX * 2 - (n - 1) * this._barGap) / n,
		);
		const maxVal = Math.max(...array);
		const showLabel = this._barWidth >= 14;

		// 그룹 수가 달라졌으면 (배열 크기 변경) 전체 재생성
		if (this._groups.length !== n) {
			this._rebuildGroups(n, svgH, showLabel);
		}

		// 각 막대 속성만 업데이트 (DOM 재생성 없음)
		array.forEach((val, i) => {
			const barH = Math.max(
				16,
				Math.round((val / maxVal) * this._maxBarHeight),
			);
			const x = this._paddingX + i * (this._barWidth + this._barGap);
			const y = svgH - this._paddingY - barH;

			// 상태 클래스 결정
			let stateClass = "state-default";
			if (i === keyIdx) {
				stateClass = "state-key";
			} else if (i === compareIdx) {
				stateClass = "state-compare";
			} else if (highlighted.includes(i) && i !== keyIdx) {
				stateClass = "state-moving";
			} else if (sorted.includes(i)) {
				stateClass = "state-sorted";
			}

			const { rect, valText, idxText } = this._groups[i];

			// rect 업데이트
			rect.setAttribute("x", x);
			rect.setAttribute("y", y);
			rect.setAttribute("width", this._barWidth);
			rect.setAttribute("height", barH);
			rect.setAttribute("class", `bar-rect ${stateClass}`);

			// 값 라벨 업데이트
			if (showLabel && valText) {
				const fontSize = Math.max(9, Math.min(12, this._barWidth - 4));
				valText.setAttribute("x", x + this._barWidth / 2);
				valText.setAttribute("y", y - 4);
				valText.setAttribute("font-size", String(fontSize));
				valText.textContent = val;
				valText.style.display = "";
			} else if (valText) {
				valText.style.display = "none";
			}

			// 인덱스 라벨 업데이트
			if (showLabel && idxText) {
				idxText.setAttribute("x", x + this._barWidth / 2);
				idxText.style.display = "";
			} else if (idxText) {
				idxText.style.display = "none";
			}
		});
	}

	/**
	 * 그룹 전체 재생성 (배열 크기 변경 시에만 호출)
	 * @private
	 */
	_rebuildGroups(n, svgH, showLabel) {
		// 기존 SVG 내용 제거
		while (this._svg.firstChild) {
			this._svg.removeChild(this._svg.firstChild);
		}
		this._groups = [];

		for (let i = 0; i < n; i++) {
			const g = this._createEl("g");

			const rect = this._createEl("rect");
			rect.setAttribute("rx", "3");
			rect.setAttribute("class", "bar-rect state-default");
			g.appendChild(rect);

			const valText = this._createEl("text");
			valText.setAttribute("text-anchor", "middle");
			valText.setAttribute("fill", "var(--text-secondary)");
			valText.setAttribute("font-family", "var(--font-mono)");
			valText.setAttribute("font-weight", "500");
			if (!showLabel) valText.style.display = "none";
			g.appendChild(valText);

			const idxText = this._createEl("text");
			idxText.setAttribute("text-anchor", "middle");
			idxText.setAttribute("fill", "var(--text-muted)");
			idxText.setAttribute("font-size", "10");
			idxText.setAttribute("font-family", "var(--font-mono)");
			idxText.setAttribute("y", svgH - 1);
			idxText.textContent = `[${i}]`;
			if (!showLabel) idxText.style.display = "none";
			g.appendChild(idxText);

			this._svg.appendChild(g);
			this._groups.push({ g, rect, valText, idxText });
		}
	}

	/**
	 * 완료 애니메이션: 순차적으로 모든 막대를 초록색으로
	 */
	animateComplete() {
		this._completing = true;
		const rects = this._svg.querySelectorAll(".bar-rect");
		const total = rects.length;
		rects.forEach((rect, i) => {
			setTimeout(() => {
				rect.setAttribute("class", "bar-rect state-sorted complete-pulse");
				if (i === total - 1) {
					setTimeout(() => { this._completing = false; }, 500);
				}
			}, i * 60);
		});
	}

	/**
	 * SVG 네임스페이스에서 요소 생성
	 * @private
	 */
	_createEl(tag) {
		return document.createElementNS("http://www.w3.org/2000/svg", tag);
	}

	/**
	 * 시각화 설정 업데이트
	 */
	getBarCount() {
		return this._groups.length;
	}

	setConfig(config) {
		if (config.barGap !== undefined) this._barGap = config.barGap;
		if (config.maxBarHeight !== undefined)
			this._maxBarHeight = config.maxBarHeight;
		if (config.paddingX !== undefined) this._paddingX = config.paddingX;
		if (config.paddingY !== undefined) this._paddingY = config.paddingY;
	}
}
