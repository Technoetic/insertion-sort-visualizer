/**
 * main.js - 삽입정렬 튜토리얼 앱 부트스트랩
 */
import { InsertionSort } from "./InsertionSort.js";
import { Visualizer } from "./Visualizer.js";
import { AnimationManager } from "./AnimationManager.js";
import { UIController } from "./UIController.js";

/** 지정 범위의 정수 난수 배열 생성 */
function generateArray(size) {
	return Array.from(
		{ length: size },
		() => Math.floor(Math.random() * 90) + 10,
	);
}

/** 앱 초기화 */
function init(size = 10) {
	const svg = document.getElementById("sort-svg");
	const array = generateArray(size);

	const sort = new InsertionSort(array);
	const viz = new Visualizer(svg);
	const anim = new AnimationManager(sort, viz);

	// UI 초기화 (이벤트 콜백 등록)
	const ui = new UIController(anim);
	ui.init();

	// 재시작 핸들러
	const restart = () => {
		ui.hideOverlay();
		anim.pause();
		init(ui.getNewArraySize());
	};
	ui.renderPseudocode();
	ui.registerNewArrayBtn(restart);
	ui.registerRestartBtn(restart);

	// 초기 렌더링 - 콜백 등록 후 실행
	anim.renderInitial();
}

document.addEventListener("DOMContentLoaded", () => init());
