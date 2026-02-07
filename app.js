document.addEventListener('DOMContentLoaded', function () {
  var STORAGE_KEY = 'todo-app-items';
  var todoInput = document.getElementById('todo-input');
  var timeHour = document.getElementById('time-hour');
  var timeMin = document.getElementById('time-min');
  var addBtn = document.getElementById('add-btn');
  var viewContainer = document.getElementById('view-container');
  var statsCount = document.getElementById('stats-count');
  var statsText = document.getElementById('stats-text');
  var todayDisplay = document.getElementById('today-display');
  var calendarTitle = document.getElementById('calendar-title');
  var calendarGrid = document.getElementById('calendar-grid');
  var selectedDateDisplay = document.getElementById('selected-date-display');
  var btnClearDate = document.getElementById('btn-clear-date');
  var btnToday = document.getElementById('btn-today');
  var prevMonthBtn = document.getElementById('prev-month');
  var nextMonthBtn = document.getElementById('next-month');
  var filterTabsEl = document.getElementById('filter-tabs');

  var now = new Date();
  var viewYear = now.getFullYear();
  var viewMonth = now.getMonth();
  var selectedDate = fmtDate(now);
  var activeFilter = 'month';
  var dayLabels = ['일', '월', '화', '수', '목', '금', '토'];

  todayDisplay.textContent = now.getFullYear() + '년 ' + (now.getMonth() + 1) + '월 ' + now.getDate() + '일 ' + dayLabels[now.getDay()] + '요일';

  // 시간 셀렉트
  addOpt(timeHour, '', '--');
  for (var h = 0; h < 24; h++) addOpt(timeHour, pad(h), pad(h));
  addOpt(timeMin, '', '--');
  for (var m = 0; m < 60; m += 10) addOpt(timeMin, pad(m), pad(m));

  var todos = loadTodos();
  renderFilterTabs();
  renderCalendar();
  renderView();

  addBtn.addEventListener('click', addTodo);
  todoInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') addTodo(); });
  btnClearDate.addEventListener('click', function () {
    selectedDate = null; timeHour.value = ''; timeMin.value = '';
    renderCalendar(); updateDateDisplay();
  });
  btnToday.addEventListener('click', function () {
    var t = new Date(); viewYear = t.getFullYear(); viewMonth = t.getMonth();
    selectedDate = fmtDate(t); renderCalendar(); updateDateDisplay();
  });
  prevMonthBtn.addEventListener('click', function () {
    viewMonth--; if (viewMonth < 0) { viewMonth = 11; viewYear--; } renderCalendar();
  });
  nextMonthBtn.addEventListener('click', function () {
    viewMonth++; if (viewMonth > 11) { viewMonth = 0; viewYear++; } renderCalendar();
  });

  // ===== 필터 탭 =====
  var filters = [
    { key: 'month', label: '이번 달', icon: '\uD83D\uDCC5' },
    { key: 'week',  label: '이번 주', icon: '\uD83D\uDCCB' },
    { key: 'today', label: '오늘',   icon: '' },
    { key: 'tomorrow', label: '내일', icon: '' },
    { key: 'day-after', label: '모레', icon: '' },
    { key: 'all',   label: '전체',   icon: '' }
  ];

  function renderFilterTabs() {
    filterTabsEl.innerHTML = '';
    filters.forEach(function (f) {
      var tab = document.createElement('button');
      tab.className = 'filter-tab' + (f.key === activeFilter ? ' active' : '');
      tab.innerHTML = (f.icon ? '<span class="tab-icon">' + f.icon + '</span>' : '') + f.label;
      tab.addEventListener('click', function () { activeFilter = f.key; renderFilterTabs(); renderView(); });
      filterTabsEl.appendChild(tab);
    });
  }

  // ===== 달력 =====
  function renderCalendar() {
    calendarGrid.innerHTML = '';
    calendarTitle.textContent = viewYear + '년 ' + (viewMonth + 1) + '월';
    var todoDates = {};
    todos.forEach(function (t) { if (t.date) todoDates[t.date] = true; });

    dayLabels.forEach(function (h, i) {
      var el = document.createElement('div');
      el.className = 'day-header' + (i === 0 ? ' sun' : '') + (i === 6 ? ' sat' : '');
      el.textContent = h; calendarGrid.appendChild(el);
    });

    var firstDay = new Date(viewYear, viewMonth, 1).getDay();
    var lastDate = new Date(viewYear, viewMonth + 1, 0).getDate();
    var todayStr = fmtDate(new Date());

    for (var i = 0; i < firstDay; i++) { var e = document.createElement('div'); e.className = 'day-cell empty'; calendarGrid.appendChild(e); }
    for (var d = 1; d <= lastDate; d++) {
      var cell = document.createElement('div');
      cell.className = 'day-cell';
      cell.textContent = d;
      var ds = fmtDate(new Date(viewYear, viewMonth, d));
      var dow = new Date(viewYear, viewMonth, d).getDay();
      if (dow === 0) cell.classList.add('sun');
      if (dow === 6) cell.classList.add('sat');
      if (ds === todayStr) cell.classList.add('today');
      if (ds === selectedDate) cell.classList.add('selected');
      if (todoDates[ds]) cell.classList.add('has-todo');
      cell.setAttribute('data-date', ds);
      cell.addEventListener('click', function () {
        var c = this.getAttribute('data-date');
        selectedDate = (selectedDate === c) ? null : c;
        renderCalendar(); updateDateDisplay();
      });
      calendarGrid.appendChild(cell);
    }
    updateDateDisplay();
  }

  function updateDateDisplay() {
    if (selectedDate) {
      var p = selectedDate.split('-');
      selectedDateDisplay.textContent = Number(p[1]) + '월 ' + Number(p[2]) + '일 선택됨';
    } else {
      selectedDateDisplay.textContent = '날짜를 선택하세요';
    }
  }

  // ===== 메인 렌더 =====
  function renderView() {
    if (activeFilter === 'month') renderMonthDashboard();
    else if (activeFilter === 'week') renderWeekDashboard();
    else renderListView();
  }

  // ===== 이번 달 대시보드 =====
  function renderMonthDashboard() {
    viewContainer.innerHTML = '';
    var grid = document.createElement('div');
    grid.className = 'month-dashboard';

    var today = new Date();
    var y = today.getFullYear(), mo = today.getMonth();
    var todayStr = fmtDate(today);
    var firstDay = new Date(y, mo, 1).getDay();
    var lastDate = new Date(y, mo + 1, 0).getDate();

    // 날짜별 할일 맵
    var dateMap = {};
    todos.forEach(function (t) {
      if (t.date) { if (!dateMap[t.date]) dateMap[t.date] = []; dateMap[t.date].push(t); }
    });
    // 정렬
    Object.keys(dateMap).forEach(function (k) {
      dateMap[k].sort(function (a, b) {
        var ta = a.time || '99:99', tb = b.time || '99:99';
        return ta < tb ? -1 : ta > tb ? 1 : 0;
      });
    });

    dayLabels.forEach(function (h, i) {
      var el = document.createElement('div');
      el.className = 'dash-header' + (i === 0 ? ' sun' : '') + (i === 6 ? ' sat' : '');
      el.textContent = h; grid.appendChild(el);
    });

    for (var i = 0; i < firstDay; i++) {
      var emp = document.createElement('div');
      emp.className = 'dash-day empty'; grid.appendChild(emp);
    }

    var totalCount = 0;
    for (var d = 1; d <= lastDate; d++) {
      var ds = fmtDate(new Date(y, mo, d));
      var dow = new Date(y, mo, d).getDay();
      var cell = document.createElement('div');
      cell.className = 'dash-day';
      if (ds === todayStr) cell.classList.add('today');

      var dateLabel = document.createElement('div');
      dateLabel.className = 'dash-date' + (dow === 0 ? ' sun' : '') + (dow === 6 ? ' sat' : '');
      dateLabel.textContent = d;
      cell.appendChild(dateLabel);

      var items = dateMap[ds] || [];
      totalCount += items.length;
      var maxShow = 3;
      items.slice(0, maxShow).forEach(function (t) {
        var line = document.createElement('div');
        line.className = 'dash-todo' + (t.completed ? ' completed-todo' : '');
        var timeStr = t.time ? '<span class="dash-time">' + fmtTime(t.time) + '</span> ' : '';
        line.innerHTML = timeStr + escHtml(t.text);
        cell.appendChild(line);
      });
      if (items.length > maxShow) {
        var more = document.createElement('div');
        more.className = 'dash-more';
        more.textContent = '+' + (items.length - maxShow) + '개 더';
        cell.appendChild(more);
      }

      grid.appendChild(cell);
    }

    statsCount.textContent = totalCount + '개';
    var rem = todos.filter(function (t) { var p = t.date; return p && p >= fmtDate(new Date(y, mo, 1)) && p <= fmtDate(new Date(y, mo + 1, 0)) && !t.completed; }).length;
    statsText.textContent = rem + '개 남음 / 이번 달';
    viewContainer.appendChild(grid);
  }

  // ===== 이번 주 대시보드 =====
  function renderWeekDashboard() {
    viewContainer.innerHTML = '';
    var wrap = document.createElement('div');
    wrap.className = 'week-dashboard';

    var today = new Date();
    var todayStr = fmtDate(today);
    var dayOfWeek = today.getDay();
    var startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);

    var dateMap = {};
    todos.forEach(function (t) {
      if (t.date) { if (!dateMap[t.date]) dateMap[t.date] = []; dateMap[t.date].push(t); }
    });
    Object.keys(dateMap).forEach(function (k) {
      dateMap[k].sort(function (a, b) {
        var ta = a.time || '99:99', tb = b.time || '99:99';
        return ta < tb ? -1 : ta > tb ? 1 : 0;
      });
    });

    var weekTotal = 0;
    var weekRemain = 0;
    for (var i = 0; i < 7; i++) {
      var d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      var ds = fmtDate(d);
      var dow = d.getDay();

      var card = document.createElement('div');
      card.className = 'week-card';
      if (ds === todayStr) card.classList.add('today');

      var label = document.createElement('div');
      label.className = 'week-date-label';
      label.textContent = dayLabels[dow];
      card.appendChild(label);

      var num = document.createElement('div');
      num.className = 'week-date-num' + (dow === 0 ? ' sun' : '') + (dow === 6 ? ' sat' : '');
      num.textContent = d.getDate();
      card.appendChild(num);

      var items = dateMap[ds] || [];
      weekTotal += items.length;
      weekRemain += items.filter(function (t) { return !t.completed; }).length;

      if (items.length === 0) {
        var emp = document.createElement('div');
        emp.className = 'week-empty';
        emp.textContent = '-';
        card.appendChild(emp);
      } else {
        var maxShow = 4;
        items.slice(0, maxShow).forEach(function (t) {
          var line = document.createElement('div');
          line.className = 'week-todo-item' + (t.completed ? ' completed-todo' : '');
          var timeStr = t.time ? '<span class="dash-time">' + fmtTime(t.time) + '</span> ' : '';
          line.innerHTML = timeStr + escHtml(t.text);
          card.appendChild(line);
        });
        if (items.length > maxShow) {
          var more = document.createElement('div');
          more.className = 'week-more';
          more.textContent = '+' + (items.length - maxShow) + '개 더';
          card.appendChild(more);
        }
      }

      wrap.appendChild(card);
    }

    statsCount.textContent = weekTotal + '개';
    statsText.textContent = weekRemain + '개 남음 / 이번 주';
    viewContainer.appendChild(wrap);
  }

  // ===== 리스트 뷰 =====
  function renderListView() {
    viewContainer.innerHTML = '';
    var ul = document.createElement('ul');
    ul.id = 'todo-list';

    var range = getFilterRange();
    var filtered = todos;
    if (range) {
      filtered = todos.filter(function (t) {
        if (!t.date) return false;
        return t.date >= range.start && t.date <= range.end;
      });
    }

    if (filtered.length === 0) {
      var emp = document.createElement('li');
      emp.className = 'empty-state';
      var lb = { today: '오늘', tomorrow: '내일', 'day-after': '모레', all: '' }[activeFilter] || '';
      emp.innerHTML = '<span class="empty-icon">\uD83D\uDCDD</span>' + (lb ? lb + ' ' : '') + '할 일이 없습니다.';
      ul.appendChild(emp);
      statsCount.textContent = '0개';
      statsText.textContent = '할 일 목록';
      viewContainer.appendChild(ul);
      return;
    }

    var rem = filtered.filter(function (t) { return !t.completed; }).length;
    statsCount.textContent = filtered.length + '개';
    statsText.textContent = rem + '개 남음 / 전체';

    var sorted = filtered.slice().sort(function (a, b) {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      var ka = (a.date || '9999-99-99') + 'T' + (a.time || '99:99');
      var kb = (b.date || '9999-99-99') + 'T' + (b.time || '99:99');
      return ka < kb ? -1 : ka > kb ? 1 : 0;
    });

    var todayStr = fmtDate(new Date());
    var tmStr = fmtDate(addDays(new Date(), 1));
    var daStr = fmtDate(addDays(new Date(), 2));
    var lastGroup = null;

    sorted.forEach(function (todo) {
      var gk = todo.completed ? '__done__' : (todo.date || '__nodate__');
      if (gk !== lastGroup) {
        lastGroup = gk;
        var hdr = document.createElement('li');
        hdr.className = 'date-group-header';
        if (todo.completed) { hdr.textContent = '완료됨'; }
        else if (!todo.date) { hdr.textContent = '날짜 미지정'; }
        else {
          var dp = todo.date.split('-');
          var lb2 = Number(dp[1]) + '월 ' + Number(dp[2]) + '일';
          if (todo.date < todayStr) { hdr.textContent = lb2 + ' (지남)'; hdr.classList.add('overdue'); }
          else if (todo.date === todayStr) { hdr.textContent = lb2 + ' (오늘)'; hdr.classList.add('today-group'); }
          else if (todo.date === tmStr) { hdr.textContent = lb2 + ' (내일)'; }
          else if (todo.date === daStr) { hdr.textContent = lb2 + ' (모레)'; }
          else { hdr.textContent = lb2; }
        }
        ul.appendChild(hdr);
      }

      var li = document.createElement('li');
      li.className = 'todo-item' + (todo.completed ? ' completed' : '');

      var cb = document.createElement('input');
      cb.type = 'checkbox'; cb.className = 'toggle-btn'; cb.checked = todo.completed;
      cb.addEventListener('change', (function (id) { return function () { toggleTodo(id); }; })(todo.id));

      var content = document.createElement('div');
      content.className = 'todo-content';
      var txt = document.createElement('span');
      txt.className = 'todo-text'; txt.textContent = todo.text;
      content.appendChild(txt);

      if (todo.date || todo.time) {
        var meta = document.createElement('div');
        meta.className = 'todo-meta';
        if (todo.date) {
          var bd = document.createElement('span');
          bd.className = 'todo-date-badge';
          var dObj = parseDate(todo.date);
          bd.textContent = (dObj.getMonth() + 1) + '월 ' + dObj.getDate() + '일';
          if (!todo.completed) {
            if (todo.date < todayStr) bd.classList.add('overdue');
            else if (todo.date === todayStr) bd.classList.add('today');
          }
          meta.appendChild(bd);
        }
        if (todo.time) {
          var tb2 = document.createElement('span');
          tb2.className = 'todo-time-badge'; tb2.textContent = fmtTime(todo.time);
          meta.appendChild(tb2);
        }
        content.appendChild(meta);
      }

      var del = document.createElement('button');
      del.className = 'delete-btn'; del.innerHTML = '&times;';
      del.addEventListener('click', (function (id) { return function () { deleteTodo(id); }; })(todo.id));

      li.appendChild(cb); li.appendChild(content); li.appendChild(del);
      ul.appendChild(li);
    });

    viewContainer.appendChild(ul);
  }

  function getFilterRange() {
    var today = new Date();
    var ts = fmtDate(today);
    if (activeFilter === 'today') return { start: ts, end: ts };
    if (activeFilter === 'tomorrow') { var s = fmtDate(addDays(today, 1)); return { start: s, end: s }; }
    if (activeFilter === 'day-after') { var s2 = fmtDate(addDays(today, 2)); return { start: s2, end: s2 }; }
    return null;
  }

  // ===== CRUD =====
  function addTodo() {
    var text = todoInput.value.trim();
    if (!text) return;
    var time = (timeHour.value && timeMin.value) ? timeHour.value + ':' + timeMin.value : null;
    todos.push({ id: genId(), text: text, completed: false, date: selectedDate || null, time: time });
    saveTodos(); renderCalendar(); renderView();
    todoInput.value = ''; todoInput.focus();
  }

  function deleteTodo(id) {
    todos = todos.filter(function (t) { return t.id !== id; });
    saveTodos(); renderCalendar(); renderView();
  }

  function toggleTodo(id) {
    todos.forEach(function (t) { if (t.id === id) t.completed = !t.completed; });
    saveTodos(); renderView();
  }

  // ===== 유틸 =====
  function fmtDate(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function parseDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var r = new Date(d); r.setDate(r.getDate() + n); return r; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function fmtTime(t) {
    var p = t.split(':'), h = +p[0], mm = p[1];
    if (h === 0) return '오전 12:' + mm;
    if (h < 12) return '오전 ' + h + ':' + mm;
    if (h === 12) return '오후 12:' + mm;
    return '오후 ' + (h - 12) + ':' + mm;
  }
  function escHtml(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function genId() { return Date.now().toString(36) + Math.random().toString(36).substr(2, 5); }
  function addOpt(sel, val, txt) { var o = document.createElement('option'); o.value = val; o.textContent = txt; sel.appendChild(o); }
  function saveTodos() { localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)); }
  function loadTodos() {
    var s = localStorage.getItem(STORAGE_KEY);
    if (s) { try { var d = JSON.parse(s); d.forEach(function (t) { if (!t.id) t.id = genId(); }); return d; } catch (e) { return []; } }
    return [];
  }
});
