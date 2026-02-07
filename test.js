const fs = require('fs');
const path = require('path');

const APP_DIR = path.dirname(__filename);
let passed = 0;
let failed = 0;
const results = [];

function test(name, fn) {
  try {
    fn();
    passed++;
    results.push({ name, status: 'PASS' });
    console.log(`  PASS: ${name}`);
  } catch (e) {
    failed++;
    results.push({ name, status: 'FAIL', error: e.message });
    console.log(`  FAIL: ${name}`);
    console.log(`        ${e.message}`);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

// ============================================================
// 1. 파일 존재 확인
// ============================================================
console.log('\n[1] 파일 존재 확인');

const indexPath = path.join(APP_DIR, 'index.html');
const appJsPath = path.join(APP_DIR, 'app.js');

test('index.html 파일이 존재해야 한다', () => {
  assert(fs.existsSync(indexPath), 'index.html 파일이 존재하지 않습니다');
});

test('app.js 파일이 존재해야 한다', () => {
  assert(fs.existsSync(appJsPath), 'app.js 파일이 존재하지 않습니다');
});

// 파일 내용 읽기
const htmlContent = fs.readFileSync(indexPath, 'utf-8');
const jsContent = fs.readFileSync(appJsPath, 'utf-8');

// ============================================================
// 2. HTML 구조 검증
// ============================================================
console.log('\n[2] HTML 구조 검증');

test('HTML에 #todo-input 요소가 있어야 한다', () => {
  assert(htmlContent.includes('id="todo-input"'), '#todo-input 요소를 찾을 수 없습니다');
});

test('HTML에 #add-btn 요소가 있어야 한다', () => {
  assert(htmlContent.includes('id="add-btn"'), '#add-btn 요소를 찾을 수 없습니다');
});

test('HTML에 #todo-list 요소가 있어야 한다', () => {
  assert(htmlContent.includes('id="todo-list"'), '#todo-list 요소를 찾을 수 없습니다');
});

test('HTML에 DOCTYPE 선언이 있어야 한다', () => {
  assert(htmlContent.includes('<!DOCTYPE html>'), 'DOCTYPE 선언이 없습니다');
});

test('HTML에 lang 속성이 있어야 한다', () => {
  assert(/<html[^>]+lang=/.test(htmlContent), 'html 태그에 lang 속성이 없습니다');
});

test('HTML에 charset 메타 태그가 있어야 한다', () => {
  assert(htmlContent.includes('charset='), 'charset 메타 태그가 없습니다');
});

test('HTML에 viewport 메타 태그가 있어야 한다', () => {
  assert(htmlContent.includes('viewport'), 'viewport 메타 태그가 없습니다');
});

// ============================================================
// 3. JavaScript 기능 검증
// ============================================================
console.log('\n[3] JavaScript 기능 검증');

test('추가(add) 기능이 구현되어 있어야 한다', () => {
  assert(
    jsContent.includes('addTodo') || jsContent.includes('add-btn'),
    '추가 기능 관련 코드를 찾을 수 없습니다'
  );
});

test('삭제(delete) 기능이 구현되어 있어야 한다', () => {
  assert(
    jsContent.includes('deleteTodo') || jsContent.includes('delete') || jsContent.includes('remove'),
    '삭제 기능 관련 코드를 찾을 수 없습니다'
  );
});

test('완료 토글(toggle) 기능이 구현되어 있어야 한다', () => {
  assert(
    jsContent.includes('toggleTodo') || jsContent.includes('toggle') || jsContent.includes('completed'),
    '완료 토글 기능 관련 코드를 찾을 수 없습니다'
  );
});

test('LocalStorage를 사용해야 한다', () => {
  assert(jsContent.includes('localStorage'), 'localStorage 사용 코드를 찾을 수 없습니다');
});

test('localStorage.setItem을 호출해야 한다', () => {
  assert(jsContent.includes('localStorage.setItem'), 'localStorage.setItem 호출을 찾을 수 없습니다');
});

test('localStorage.getItem을 호출해야 한다', () => {
  assert(jsContent.includes('localStorage.getItem'), 'localStorage.getItem 호출을 찾을 수 없습니다');
});

test('빈 문자열 방지 로직이 있어야 한다', () => {
  assert(
    jsContent.includes('trim()') || jsContent.includes('.trim('),
    '빈 문자열 방지를 위한 trim() 호출을 찾을 수 없습니다'
  );
  assert(
    jsContent.includes('if (!text)') || jsContent.includes('if (text === "")') ||
    jsContent.includes("if (text === '')") || jsContent.includes('text.length'),
    '빈 문자열 체크 조건문을 찾을 수 없습니다'
  );
});

test('Enter 키 지원이 구현되어 있어야 한다', () => {
  assert(
    jsContent.includes('Enter') || jsContent.includes('keydown') || jsContent.includes('keypress') || jsContent.includes('keyup'),
    'Enter 키 이벤트 관련 코드를 찾을 수 없습니다'
  );
});

test('DOM 요소 생성을 통한 렌더링이 구현되어 있어야 한다', () => {
  assert(
    jsContent.includes('createElement') || jsContent.includes('innerHTML'),
    'DOM 렌더링 관련 코드를 찾을 수 없습니다'
  );
});

test('JSON.stringify를 사용하여 데이터를 저장해야 한다', () => {
  assert(jsContent.includes('JSON.stringify'), 'JSON.stringify 호출을 찾을 수 없습니다');
});

test('JSON.parse를 사용하여 데이터를 불러와야 한다', () => {
  assert(jsContent.includes('JSON.parse'), 'JSON.parse 호출을 찾을 수 없습니다');
});

// ============================================================
// 4. CSS 스타일 검증
// ============================================================
console.log('\n[4] CSS 스타일 검증');

test('CSS 스타일이 포함되어 있어야 한다', () => {
  assert(
    htmlContent.includes('<style>') || htmlContent.includes('<link'),
    'CSS 스타일을 찾을 수 없습니다'
  );
});

test('#todo-input에 대한 스타일이 있어야 한다', () => {
  assert(htmlContent.includes('#todo-input'), '#todo-input 스타일을 찾을 수 없습니다');
});

test('#add-btn에 대한 스타일이 있어야 한다', () => {
  assert(htmlContent.includes('#add-btn'), '#add-btn 스타일을 찾을 수 없습니다');
});

test('#todo-list에 대한 스타일이 있어야 한다', () => {
  assert(htmlContent.includes('#todo-list') || htmlContent.includes('todo-list'), '#todo-list 스타일을 찾을 수 없습니다');
});

test('완료 상태에 대한 스타일이 있어야 한다', () => {
  assert(
    htmlContent.includes('.completed') || htmlContent.includes('line-through'),
    '완료 상태 스타일을 찾을 수 없습니다'
  );
});

test('반응형 디자인(미디어 쿼리)이 적용되어 있어야 한다', () => {
  assert(htmlContent.includes('@media'), '미디어 쿼리를 찾을 수 없습니다');
});

// ============================================================
// 5. script 태그 연결 검증
// ============================================================
console.log('\n[5] script 태그 연결 검증');

test('app.js가 script 태그로 연결되어 있어야 한다', () => {
  assert(
    htmlContent.includes('<script src="app.js"') || htmlContent.includes("<script src='app.js'"),
    'app.js script 태그를 찾을 수 없습니다'
  );
});

test('script 태그가 body 종료 태그 이전에 위치해야 한다', () => {
  const scriptIndex = htmlContent.indexOf('<script src="app.js"');
  const bodyCloseIndex = htmlContent.indexOf('</body>');
  assert(
    scriptIndex !== -1 && bodyCloseIndex !== -1 && scriptIndex < bodyCloseIndex,
    'script 태그가 </body> 이전에 위치하지 않습니다'
  );
});

// ============================================================
// 결과 요약
// ============================================================
console.log('\n============================================================');
console.log(`테스트 결과: 총 ${passed + failed}개 | PASS: ${passed}개 | FAIL: ${failed}개`);
console.log('============================================================');

if (failed > 0) {
  console.log('\n실패한 테스트:');
  results.filter(r => r.status === 'FAIL').forEach(r => {
    console.log(`  - ${r.name}: ${r.error}`);
  });
  process.exit(1);
} else {
  console.log('\n모든 테스트를 통과했습니다!');
  process.exit(0);
}
