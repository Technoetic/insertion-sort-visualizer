/**
 * InsertionSort - 삽입정렬 알고리즘 클래스
 * Trace 기반: 각 단계의 배열 상태를 스냅샷으로 저장
 * Hole 개념: 삽입 시 원소를 이동하며 빈 공간이 왼쪽으로 이동
 */
export class InsertionSort {
	/** 슈도코드 라인 정의 */
	static PSEUDOCODE = [
		{ text: "function insertionSort(arr):", indent: 0, line: 0 },
		{ text: "for i = 1 to n-1:", indent: 1, line: 1 },
		{ text: "key = arr[i]", indent: 2, line: 2 },
		{ text: "j = i - 1", indent: 2, line: 3 },
		{ text: "while j >= 0 and arr[j] > key:", indent: 2, line: 4 },
		{ text: "  arr[j+1] = arr[j]", indent: 2, line: 5 },
		{ text: "  j = j - 1", indent: 2, line: 6 },
		{ text: "arr[j+1] = key", indent: 2, line: 7 },
	];

	constructor(array = []) {
		this._original = [...array];
		this._trace = [];
		this._index = -1;
		this._buildTrace();
	}

	/**
	 * 전체 Trace 빌드
	 * 삽입정렬을 처음부터 끝까지 실행하면서 각 단계를 기록
	 */
	_buildTrace() {
		const arr = [...this._original];
		const n = arr.length;

		// 초기 상태
		this._addStep(
			arr,
			[],
			[],
			-1,
			-1,
			-1,
			"삽입정렬을 시작합니다. 첫 번째 원소는 이미 정렬된 상태입니다.",
			"init",
		);

		for (let i = 1; i < n; i++) {
			const key = arr[i];
			let j = i - 1;

			// Step 1: 키 선택
			this._addStep(
				arr,
				[i],
				Array.from({ length: i }, (_, k) => k),
				i,
				-1,
				2,
				`키: ${key} 선택. 손패에서 ${key}번 카드를 뽑았습니다.`,
				"select_key",
			);

			// Step 2: j 초기화
			this._addStep(
				arr,
				[i],
				Array.from({ length: i }, (_, k) => k),
				i,
				j >= 0 ? j : -1,
				3,
				`j = ${j}. 왼쪽 정렬된 구간과 비교를 시작합니다.`,
				"init_j",
			);

			// Step 3~6: 비교 루프
			while (j >= 0 && arr[j] > key) {
				// 비교 단계
				this._addStep(
					arr,
					[j],
					Array.from({ length: i }, (_, k) => k),
					i,
					j,
					4,
					`${arr[j]} > ${key} → ${arr[j]}를 오른쪽으로 한 칸 밉니다.`,
					"compare",
				);

				// Hole 이동: arr[j]를 arr[j+1]로 이동
				arr[j + 1] = arr[j];
				this._addStep(
					arr,
					[j + 1],
					Array.from({ length: i }, (_, k) => k),
					i,
					j,
					5,
					`arr[${j + 1}] = arr[${j}] = ${arr[j + 1]}. 빈 공간이 왼쪽으로 이동.`,
					"move",
				);

				// j 감소
				j--;
				this._addStep(
					arr,
					j >= 0 ? [j] : [],
					Array.from({ length: i }, (_, k) => k),
					i,
					j,
					6,
					j >= 0
						? `j = ${j}. 계속 비교합니다.`
						: `j = ${j}. 배열 시작에 도달했습니다.`,
					"dec_j",
				);
			}

			// Step 7: 키 삽입
			arr[j + 1] = key;
			this._addStep(
				arr,
				[j + 1],
				Array.from({ length: i + 1 }, (_, k) => k),
				-1,
				-1,
				7,
				`arr[${j + 1}] = ${key}. ${key}를 올바른 위치에 삽입했습니다! ✓`,
				"insert",
			);
		}

		// 완료 상태
		this._addStep(
			arr,
			[],
			Array.from({ length: n }, (_, k) => k),
			-1,
			-1,
			0,
			"🎉 정렬 완료! 모든 원소가 올바른 위치에 있습니다.",
			"complete",
		);
	}

	/**
	 * Trace에 새로운 단계 추가
	 */
	_addStep(
		arr,
		highlighted,
		sorted,
		keyIdx,
		compareIdx,
		pseudoLine,
		description,
		phase,
	) {
		this._trace.push({
			array: [...arr],
			highlighted: [...highlighted],
			sorted: [...sorted],
			keyIdx,
			compareIdx,
			pseudoLine,
			description,
			phase,
		});
	}

	// ── Public API ──

	/**
	 * 현재 단계의 상태 반환
	 */
	current() {
		if (this._index < 0) return this._trace[0];
		return this._trace[Math.min(this._index, this._trace.length - 1)];
	}

	/**
	 * 다음 단계로 이동
	 */
	nextStep() {
		if (this._index < this._trace.length - 1) {
			this._index++;
		}
		return this.current();
	}

	/**
	 * 이전 단계로 이동
	 */
	prevStep() {
		if (this._index > 0) {
			this._index--;
		}
		return this.current();
	}

	/**
	 * 처음으로 이동
	 */
	reset() {
		this._index = 0;
		return this.current();
	}

	/**
	 * 끝으로 이동
	 */
	toEnd() {
		this._index = this._trace.length - 1;
		return this.current();
	}

	/**
	 * 다음 단계 존재 여부
	 */
	hasNext() {
		return this._index < this._trace.length - 1;
	}

	/**
	 * 이전 단계 존재 여부
	 */
	hasPrev() {
		return this._index > 0;
	}

	/**
	 * 현재/전체 단계 정보
	 */
	getStepInfo() {
		return {
			current: Math.max(0, this._index),
			total: this._trace.length - 1,
		};
	}

	/**
	 * 전체 Trace 반환
	 */
	getTrace() {
		return [...this._trace];
	}

	/**
	 * 정렬 완료 여부
	 */
	isComplete() {
		return this._index === this._trace.length - 1;
	}
}
