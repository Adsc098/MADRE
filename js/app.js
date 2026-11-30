(function () {
  'use strict';

  const STORAGE_KEY = 'SICEP_6A_2026GM_STATE_V1';

  // Exact 35 students from "6° A 2026Gm.xlsx" without modifying or inventing names
  const ORIGINAL_STUDENTS_SEED = [
    { no: 1, name: 'ACOSTA MATEOS ITZEL ALEJANDRA', gender: 'M', group: '6° A', notes: '' },
    { no: 2, name: 'AGUILAR CRISTERNA ARELI LUCIA', gender: 'M', group: '6° A', notes: '' },
    { no: 3, name: 'ALMANZA MORENO ADIR EMILIANO', gender: 'H', group: '6° A', notes: '' },
    { no: 4, name: 'ALVAREZ VAZQUEZ DAMIAN ALEJANDRO', gender: 'H', group: '6° A', notes: '' },
    { no: 5, name: 'BARRAZA GONZALEZ EDUARDO', gender: 'H', group: '6° A', notes: '' },
    { no: 6, name: 'CABRERA LOREDO EMILY AYLIN', gender: 'M', group: '6° A', notes: '' },
    { no: 7, name: 'CANTU GARCIA EYMI ALONDRA', gender: 'M', group: '6° A', notes: '' },
    { no: 8, name: 'CANTU TRIANA TADEO RAFAEL', gender: 'H', group: '6° A', notes: '' },
    { no: 9, name: 'DIMAS ARREOLA BRITTANY MARLEN', gender: 'M', group: '6° A', notes: '' },
    { no: 10, name: 'ESQUEDA BOTELLO XIMENA CECILIA', gender: 'M', group: '6° A', notes: '' },
    { no: 11, name: 'ESTRADA CRUZ VANESSA', gender: 'M', group: '6° A', notes: '' },
    { no: 12, name: 'FERNANDEZ MENDOZA BASTIAN DE JESUS', gender: 'H', group: '6° A', notes: '' },
    { no: 13, name: 'GARCÍA NAVARRO VALERIA ALEJANDRA', gender: 'M', group: '6° A', notes: '' },
    { no: 14, name: 'GARZA DE LEON MAGGIE AYLEEN', gender: 'M', group: '6° A', notes: '' },
    { no: 15, name: 'GONZALEZ DE LEON PADRON VALENTINA', gender: 'M', group: '6° A', notes: '' },
    { no: 16, name: 'IBARRA RODRIGUEZ  IVANNA NICOLE', gender: 'M', group: '6° A', notes: '' },
    { no: 17, name: 'LEAL MARTINEZ ESTEBAN ELIUTT', gender: 'H', group: '6° A', notes: '' },
    { no: 18, name: 'LOERA ALFARO VANESSA', gender: 'M', group: '6° A', notes: '' },
    { no: 19, name: 'MARTINEZ DE LA O ALLISON IVANNA', gender: 'M', group: '6° A', notes: '' },
    { no: 20, name: 'MORENO SANDOVAL SARAH CATALINA', gender: 'M', group: '6° A', notes: '' },
    { no: 21, name: 'OLACHEA BARRON MIA VALENTINA', gender: 'M', group: '6° A', notes: '' },
    { no: 22, name: 'PAZ CARRILLO MIRANDA ISABELA', gender: 'M', group: '6° A', notes: '' },
    { no: 23, name: 'PEÑA SANMIGUEL OWEN JARED', gender: 'H', group: '6° A', notes: '' },
    { no: 24, name: 'PEREZ ORTIZ NATASHA CAROLINA', gender: 'M', group: '6° A', notes: '' },
    { no: 25, name: 'PEREZ REYES EDHER ABISAI', gender: 'H', group: '6° A', notes: '' },
    { no: 26, name: 'PEREZ RODRÍGUEZ HANNAH VALERIA', gender: 'M', group: '6° A', notes: '' },
    { no: 27, name: 'RAMIREZ ABUNDIS RENATA ABIGAIL', gender: 'M', group: '6° A', notes: '' },
    { no: 28, name: 'RAMIREZ ALVAREZ ALEXIS DOMINIC', gender: 'H', group: '6° A', notes: '' },
    { no: 29, name: 'RAMOS OLLIVARY SARA MIA', gender: 'M', group: '6° A', notes: '' },
    { no: 30, name: 'RODRIGUEZ CARRANZA ANGEL MATEO', gender: 'H', group: '6° A', notes: '' },
    { no: 31, name: 'RODRIGUEZ DE LA CRUZ VICTORIA KATALINA ', gender: 'M', group: '6° A', notes: '' },
    { no: 32, name: 'RODRIGUEZ PADILLA CESAR', gender: 'H', group: '6° A', notes: '' },
    { no: 33, name: 'RODRIGUEZ SANCHEZ ALDO FABIAN', gender: 'H', group: '6° A', notes: '' },
    { no: 34, name: 'VALDEZ CRUZ EDUARDO', gender: 'H', group: '6° A', notes: '' },
    { no: 35, name: 'VAZQUEZ MORALES ANGEL DAMIAN', gender: 'H', group: '6° A', notes: '' }
  ];

  // Exact 5 rows from Hoja2 ("CONTROL DE EVALUACIÓN Y PONDERACIONES (100%)") in "6° A 2026Gm.xlsx"
  const ORIGINAL_HOJA2_SEED = {
    1: { examen: 20, tareas: 0, trabajos: 0, muestreos: 0, proyectos: 6, participacion: 10, disciplina: 10 },
    2: { examen: 18, tareas: 22, trabajos: 27, muestreos: 3, proyectos: 5, participacion: 9, disciplina: 10 },
    3: { examen: 14, tareas: 18, trabajos: 20, muestreos: 2, proyectos: 4, participacion: 8, disciplina: 8 },
    4: { examen: 11, tareas: 15, trabajos: 18, muestreos: 1, proyectos: 3, participacion: 6, disciplina: 7 },
    5: { examen: 8, tareas: 10, trabajos: 12, muestreos: 1, proyectos: 2, participacion: 5, disciplina: 6 }
  };

  // Initial realistic diagnostic grades for the 4 formative fields so the dashboard charts are immediately rich and informative, while allowing 1-click reset to virgin sheet
  function buildDefaultState() {
    const periods = ['DIAGNOSTICO', 'TRIMESTRE_1', 'TRIMESTRE_2', 'TRIMESTRE_3'];
    const students = ORIGINAL_STUDENTS_SEED.map((s, idx) => {
      const id = 'stu_' + s.no;
      const gradesByPeriod = {};
      const weightedByPeriod = {};

      periods.forEach((p, pIdx) => {
        if (p === 'DIAGNOSTICO') {
          // Seed formative fields with realistic diagnostic scores (or linked to Hoja2 for first 5)
          const base = [
            [7.5, 7.0, 8.0, 8.5],
            [9.5, 9.0, 9.2, 9.5],
            [7.5, 7.2, 7.8, 8.0],
            [6.5, 6.0, 6.8, 7.0],
            [5.5, 5.2, 5.8, 6.0]
          ][idx] || [
            Number((7.0 + ((idx * 3) % 28) / 10).toFixed(1)),
            Number((6.8 + ((idx * 5) % 30) / 10).toFixed(1)),
            Number((7.2 + ((idx * 7) % 26) / 10).toFixed(1)),
            Number((7.5 + ((idx * 2) % 24) / 10).toFixed(1))
          ];
          gradesByPeriod[p] = {
            lenguajes: base[0],
            saberes: base[1],
            etica: base[2],
            humano: base[3]
          };

          // Exact Hoja2 seed for students 1-5, empty (null) for 6-35 just like the uploaded Excel
          const wSeed = ORIGINAL_HOJA2_SEED[s.no];
          weightedByPeriod[p] = wSeed
            ? { ...wSeed }
            : { examen: null, tareas: null, trabajos: null, muestreos: null, proyectos: null, participacion: null, disciplina: null };
        } else {
          gradesByPeriod[p] = { lenguajes: null, saberes: null, etica: null, humano: null };
          weightedByPeriod[p] = { examen: null, tareas: null, trabajos: null, muestreos: null, proyectos: null, participacion: null, disciplina: null };
        }
      });

      return {
        id,
        no: s.no,
        name: s.name,
        gender: s.gender,
        group: s.group,
        notes: s.notes,
        grades: gradesByPeriod,
        weighted: weightedByPeriod
      };
    });

    return {
      currentView: 'inicio',
      currentPeriod: 'DIAGNOSTICO',
      searchQuery: '',
      schoolConfig: {
        schoolType: 'ESCUELA PRIMARIA FEDERAL',
        schoolName: 'SALVADOR ZUBIRAN ANCHONDO T. M.',
        cct: '19DPR1719T',
        zone: 'No. 114',
        region: 'No. 6',
        phone: '81 81 48 58 08',
        address: 'CIRCUITO DE LOS LLANOS S/N COL. EX HDA SANTA ROSA, APODACA N. L.',
        teacher: 'CLAUDIA CHAVARRÍA RAMÍREZ',
        cycle: '2026 - 2027',
        group: '6° A'
      },
      security: {
        username: 'cchavarria',
        password: '2026'
      },
      gradeInputMode: localStorage.getItem('SICEP_GRADE_INPUT_MODE') || 'decimal',
      students
    };
  }

  let state = loadState();
  state.gradeInputMode = localStorage.getItem('SICEP_GRADE_INPUT_MODE') || 'decimal';
  let activeStudentModalId = null;
  let pendingDeleteStudentId = null;
  let charts = {
    fields: null,
    distribution: null,
    comparison: null,
    trend: null
  };

  const SESSION_AUTH_KEY = 'SICEP_LOGGED_IN_USER';
  const SESSION_USER_DATA_KEY = 'SICEP_USER_DATA';

  function getCurrentUser() {
    try {
      const raw = sessionStorage.getItem(SESSION_USER_DATA_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const sessionUser = sessionStorage.getItem(SESSION_AUTH_KEY);
    if (sessionUser) {
      if (sessionUser.toUpperCase() === 'ADMINISTRADOR' || sessionUser.toLowerCase() === 'admin') {
        return { usuario: sessionUser, nombre: 'DIRECTOR GENERAL', rol: 'admin' };
      }
      return { usuario: sessionUser, nombre: (state.schoolConfig && state.schoolConfig.teacher) || 'Docente', rol: 'docente' };
    }
    return null;
  }

  function checkSessionAuth() {
    const modal = document.getElementById('authLockModal');
    const teacherPill = document.getElementById('topTeacherNamePill');
    const teacherText = document.getElementById('topTeacherNameText');
    const navConfig = document.getElementById('navBtnConfiguracion');
    const dockConfig = document.getElementById('dockBtnConfiguracion');
    const adminGroupWrap = document.getElementById('adminGroupSelectorWrap');
    const adminDocentesSec = document.getElementById('adminDocentesSection');

    const currentUser = getCurrentUser();

    if (currentUser) {
      if (modal) modal.classList.add('hidden');
      if (teacherPill) teacherPill.classList.remove('hidden');

      const isAdmin = (currentUser.rol === 'admin' || currentUser.rol === 'director');

      if (isAdmin) {
        // Modo Administrador / Director
        if (teacherText) teacherText.innerHTML = '🛡️ <span class="text-amber-300 font-extrabold">Director General</span>';
        if (teacherPill) {
          teacherPill.className = 'hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-900 border border-amber-400/60 text-xs font-semibold text-amber-200 shadow';
        }
        if (navConfig) navConfig.classList.remove('hidden');
        if (dockConfig) dockConfig.classList.remove('hidden');
        if (adminGroupWrap) adminGroupWrap.classList.remove('hidden');
        if (adminDocentesSec) adminDocentesSec.classList.remove('hidden');

        // Permitir modificar configuración institucional
        const schoolInputs = document.querySelectorAll('#schoolConfigForm input');
        schoolInputs.forEach(i => i.removeAttribute('readonly'));
        const submitSchoolBtn = document.querySelector('#schoolConfigForm button[type="submit"]');
        if (submitSchoolBtn) {
          submitSchoolBtn.disabled = false;
          submitSchoolBtn.className = 'px-5 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shadow transition cursor-pointer';
          submitSchoolBtn.textContent = 'Guardar Configuración Institucional y Ciclo';
        }

        renderAdminGroupSelector();
        renderDocentesTable();
      } else {
        // Modo Docente Regular
        const groupLabel = currentUser.group || (state.schoolConfig && state.schoolConfig.group) || '';
        if (teacherText) teacherText.textContent = `👩‍🏫 ${currentUser.nombre || state.schoolConfig.teacher} (${groupLabel})`;
        if (teacherPill) {
          teacherPill.className = 'hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-900/60 border border-white/20 text-xs font-semibold text-stone-200';
        }
        // Solo las cuentas de administrador pueden ver y acceder a configuración
        if (navConfig) navConfig.classList.add('hidden');
        if (dockConfig) dockConfig.classList.add('hidden');
        if (adminGroupWrap) adminGroupWrap.classList.add('hidden');
        if (adminDocentesSec) adminDocentesSec.classList.add('hidden');

        // Si por alguna razón estaba en configuración, redirigir a inicio
        if (state.currentView === 'configuracion') {
          switchView('inicio');
        }

        // Bloquear inputs en el formulario de configuración para docentes
        const schoolInputs = document.querySelectorAll('#schoolConfigForm input');
        schoolInputs.forEach(i => i.setAttribute('readonly', 'readonly'));
        const submitSchoolBtn = document.querySelector('#schoolConfigForm button[type="submit"]');
        if (submitSchoolBtn) {
          submitSchoolBtn.disabled = true;
          submitSchoolBtn.className = 'px-5 py-2.5 rounded-full bg-stone-300 text-stone-500 font-bold text-xs shadow-none cursor-not-allowed';
          submitSchoolBtn.textContent = '🔒 Solo el Director General puede modificar la configuración y el ciclo escolar';
        }
      }
    } else {
      if (modal) {
        modal.classList.remove('hidden');
        const userInput = document.getElementById('loginUsernameInput');
        if (userInput) userInput.value = '';
        const pwdInput = document.getElementById('loginPasswordInput');
        if (pwdInput) pwdInput.value = '';
      }
      if (teacherPill) teacherPill.classList.add('hidden');
      if (navConfig) navConfig.classList.add('hidden');
      if (dockConfig) dockConfig.classList.add('hidden');
      if (adminGroupWrap) adminGroupWrap.classList.add('hidden');
    }
  }

  async function renderAdminGroupSelector() {
    const sel = document.getElementById('adminGroupSelect');
    if (!sel) return;

    if (typeof AppDB !== 'undefined' && AppDB.getMode() === 'mysql') {
      const docentes = await AppDB.getDocentes();
      if (docentes && docentes.length > 0) {
        const groupsWithTeachers = docentes.filter(d => d.id_grupo);
        sel.innerHTML = groupsWithTeachers.map(g => {
          const isSelected = (state.schoolConfig && Number(state.schoolConfig.id_grupo) === Number(g.id_grupo)) ? 'selected' : '';
          return `<option value="${g.id_grupo}" ${isSelected} class="text-stone-900 font-semibold">${g.grado}° ${g.seccion} · ${g.nombre_completo}</option>`;
        }).join('');
        return;
      }
    }

    sel.innerHTML = `<option value="1" selected class="text-stone-900 font-semibold">${state.schoolConfig.group} · ${state.schoolConfig.teacher}</option>`;
  }

  async function renderDocentesTable() {
    const tbody = document.getElementById('docentesTableBody');
    if (!tbody) return;

    if (typeof AppDB === 'undefined' || AppDB.getMode() !== 'mysql') {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="py-4 text-center text-amber-800 font-semibold bg-amber-50/60">
            ⚠️ Modo Local: Para gestionar docentes y grupos conecta el servidor MySQL (INICIAR_SERVIDOR.bat).
          </td>
        </tr>
      `;
      return;
    }

    const docentes = await AppDB.getDocentes();
    if (!docentes || docentes.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="py-4 text-center text-stone-500">No se encontraron docentes registrados.</td></tr>`;
      return;
    }

    tbody.innerHTML = docentes.map(d => {
      const isAdmin = (d.rol === 'admin' || d.rol === 'director');
      const rolBadge = isAdmin
        ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[10px]">Director (Admin)</span>`
        : `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-[10px]">Docente</span>`;

      const grupoText = d.grado ? `${d.grado}° ${d.seccion}` : '<span class="text-stone-400 italic">Sin grupo asignado</span>';
      const cicloText = d.ciclo_escolar || '-';
      const alumnosText = d.total_alumnos !== undefined ? `${d.total_alumnos} alumnos` : '-';

      const actionBtns = isAdmin
        ? `<span class="text-stone-400 italic text-[11px]">Cuenta Principal</span>`
        : `
          <button
            type="button"
            data-asignar-docente="${d.id_docente}"
            data-asignar-nombre="${d.nombre_completo}"
            data-asignar-grado="${d.grado || '1'}"
            data-asignar-seccion="${d.seccion || 'A'}"
            data-asignar-ciclo="${d.ciclo_escolar || state.schoolConfig.cycle || '2026 - 2027'}"
            class="px-2.5 py-1 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-semibold text-[11px] shadow transition cursor-pointer"
          >
            Reasignar Grupo
          </button>
        `;

      return `
        <tr class="hover:bg-amber-50/40 transition">
          <td class="py-2.5 px-3.5 font-bold text-stone-900">${d.nombre_completo}</td>
          <td class="py-2.5 px-3 font-mono font-semibold text-stone-700">${d.usuario}</td>
          <td class="py-2.5 px-3 font-mono text-stone-400">••••••••</td>
          <td class="py-2.5 px-3 text-center">${rolBadge}</td>
          <td class="py-2.5 px-3.5 text-center font-bold text-stone-800">${grupoText}</td>
          <td class="py-2.5 px-3 text-center text-stone-600">${cicloText}</td>
          <td class="py-2.5 px-3 text-center font-semibold text-stone-700">${alumnosText}</td>
          <td class="py-2.5 px-3.5 text-center">${actionBtns}</td>
        </tr>
      `;
    }).join('');
  }

  function updateDbUI() {
    checkSessionAuth();
    const modeBadge = document.getElementById('dbModeBadge');
    const apiUrlLabel = document.getElementById('dbApiUrlLabel');
    const syncStatusText = document.getElementById('dbSyncStatusText');
    const saveTxt = document.getElementById('saveStatusText');
    const topBadge = document.getElementById('topDbStatusBadge');
    const topDot = document.getElementById('topDbStatusDot');
    const topText = document.getElementById('topDbStatusText');
    const loginDot = document.getElementById('loginDbStatusDot');
    const loginText = document.getElementById('loginDbStatusText');

    const isMysql = typeof AppDB !== 'undefined' && AppDB.getMode() === 'mysql';

    if (apiUrlLabel && typeof AppDB !== 'undefined') {
      apiUrlLabel.textContent = AppDB.getApiUrl();
    }

    if (modeBadge) {
      if (isMysql) {
        modeBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300';
        modeBadge.textContent = '🐬 Conectado a MySQL';
      } else {
        modeBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300';
        modeBadge.textContent = '💾 Modo Local (Sin Servidor)';
      }
    }

    if (syncStatusText) {
      if (isMysql) {
        syncStatusText.className = 'font-semibold text-emerald-700';
        syncStatusText.textContent = '✓ Conectado al Servidor MySQL (sicep_escolar)';
      } else {
        syncStatusText.className = 'font-semibold text-amber-700';
        syncStatusText.textContent = '💾 Guardado local activo (Servidor MySQL en espera)';
      }
    }

    if (saveTxt) {
      saveTxt.textContent = isMysql ? 'MySQL sincronizado' : 'Guardado local';
    }

    // Top Header Status Badge
    if (topBadge && topDot && topText) {
      if (isMysql) {
        topBadge.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 shadow-sm transition';
        topDot.className = 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse';
        topText.textContent = 'MySQL Conectado';
      } else {
        topBadge.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-950/70 border border-amber-500/40 text-amber-200 shadow-sm transition cursor-pointer hover:bg-amber-900/80';
        topDot.className = 'w-2 h-2 rounded-full bg-amber-400';
        topText.textContent = 'Modo Local (Offline)';
      }
    }

    // Login Modal Status
    if (loginDot && loginText) {
      if (isMysql) {
        loginDot.className = 'w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse';
        loginText.innerHTML = '✓ Conexión MySQL activa · <span class="font-bold">sicep_escolar</span>';
        loginText.className = 'text-emerald-700 font-semibold';
      } else {
        loginDot.className = 'w-2 h-2 rounded-full bg-amber-500 inline-block';
        loginText.innerHTML = '⚠️ Modo Local · Inicia <span class="font-mono font-bold">INICIAR_SERVIDOR.bat</span>';
        loginText.className = 'text-amber-800 font-semibold';
      }
    }
  }

  function loadState() {
    const def = buildDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students) && parsed.students.length > 0) {
          return {
            ...def,
            ...parsed,
            currentView: parsed.currentView || def.currentView || 'inicio',
            currentPeriod: parsed.currentPeriod || def.currentPeriod || 'DIAGNOSTICO',
            searchQuery: parsed.searchQuery || '',
            schoolConfig: { ...def.schoolConfig, ...(parsed.schoolConfig || {}) },
            security: { ...def.security, ...(parsed.security || {}) },
            students: parsed.students
          };
        }
      }
    } catch (err) {
      console.warn('No se pudo leer localStorage:', err);
    }
    return def;
  }

  function saveState(showFeedback = false, customMsg = 'Guardado automático') {
    if (typeof AppDB !== 'undefined') {
      AppDB.saveState(state).catch(err => console.warn('AppDB save error:', err));
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {
        console.warn('No se pudo guardar en localStorage:', err);
      }
    }

    const dot = document.getElementById('saveStatusDot');
    const txt = document.getElementById('saveStatusText');
    const isMysql = typeof AppDB !== 'undefined' && AppDB.getMode() === 'mysql';

    if (dot && txt) {
      dot.className = isMysql ? 'w-2 h-2 rounded-full bg-cyan-400 animate-ping' : 'w-2 h-2 rounded-full bg-emerald-400 animate-ping';
      txt.textContent = isMysql ? 'Sincronizando con MySQL...' : 'Sincronizado ahora';
      setTimeout(() => {
        dot.className = isMysql ? 'w-2 h-2 rounded-full bg-cyan-400' : 'w-2 h-2 rounded-full bg-emerald-400';
        txt.textContent = isMysql ? 'MySQL sincronizado' : 'Guardado local';
      }, 900);
    }
    updateDbUI();
    if (showFeedback) {
      showToast(customMsg);
    }
  }

  function showToast(message) {
    const toast = document.getElementById('toastNotification');
    const msgEl = document.getElementById('toastMessage');
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 2800);
  }

  // ===================================================================
  // CALCULATION ENGINE (Exact Excel Formulas from EXAMENES & Hoja2)
  // ===================================================================

  function calcFormativeRow(g) {
    if (!g) return { suma: 0, prom: 0, hasAny: false, isComplete: false };
    const vals = [g.lenguajes, g.saberes, g.etica, g.humano];
    const numericVals = vals.filter(v => v !== null && v !== '' && !isNaN(Number(v))).map(Number);
    const hasAny = numericVals.length > 0;
    const isComplete = numericVals.length === 4;
    // Exact Excel formula: =SUM(C11:F11) and =AVERAGE(G11/4)
    const suma = numericVals.reduce((acc, v) => acc + v, 0);
    const prom = suma / 4;
    return {
      suma: Number(suma.toFixed(2)),
      prom: Number(prom.toFixed(2)),
      hasAny,
      isComplete
    };
  }

  function calcWeightedRow(w) {
    if (!w) {
      return { hasAny: false, pctExamen: null, pctTareas: null, pctTrabajos: null, pctMuestProy: null, pctParticipacion: null, pctDisciplina: null, totalPct: null, calificacion: null, estatus: '' };
    }
    const rawFields = [w.examen, w.tareas, w.trabajos, w.muestreos, w.proyectos, w.participacion, w.disciplina];
    // Excel: COUNTA(C5,E5,G5,I5,J5,L5,N5)=0
    const hasAny = rawFields.some(v => v !== null && v !== undefined && v !== '');
    if (!hasAny) {
      return { hasAny: false, pctExamen: null, pctTareas: null, pctTrabajos: null, pctMuestProy: null, pctParticipacion: null, pctDisciplina: null, totalPct: null, calificacion: null, estatus: '' };
    }

    const c = Number(w.examen || 0);       // Max 20 -> 30%
    const e = Number(w.tareas || 0);       // Max 25 -> 20%
    const g = Number(w.trabajos || 0);     // Max 30 -> 20%
    const i = Number(w.muestreos || 0);    // Max 3
    const j = Number(w.proyectos || 0);    // Max 6 -> (I+J)/9 * 10%
    const l = Number(w.participacion || 0);// Max 10 -> 10%
    const n = Number(w.disciplina || 0);   // Max 10 -> 10%

    const pctExamen = (c / 20) * 0.30;
    const pctTareas = (e / 25) * 0.20;
    const pctTrabajos = (g / 30) * 0.20;
    const pctMuestProy = ((i + j) / 9) * 0.10;
    const pctParticipacion = (l / 10) * 0.10;
    const pctDisciplina = (n / 10) * 0.10;

    const totalPct = pctExamen + pctTareas + pctTrabajos + pctMuestProy + pctParticipacion + pctDisciplina;
    const calificacion = totalPct * 10;
    const estatus = calificacion >= 6 ? 'APROBADO' : 'REPROBADO';

    return {
      hasAny: true,
      pctExamen,
      pctTareas,
      pctTrabajos,
      pctMuestProy,
      pctParticipacion,
      pctDisciplina,
      totalPct,
      calificacion,
      estatus
    };
  }

  // Compute Group-Wide KPIs for the current period
  function computeGroupStats() {
    const period = state.currentPeriod || 'DIAGNOSTICO';
    const students = state.students;
    const totalStudents = students.length;

    let capturedFormativeCount = 0;
    let completeFormativeCount = 0;
    let weightedCapturedCount = 0;

    let sumLenguajes = 0, cntLenguajes = 0;
    let sumSaberes = 0, cntSaberes = 0;
    let sumEtica = 0, cntEtica = 0;
    let sumHumano = 0, cntHumano = 0;

    let totalSumaAll = 0;
    const studentEffectiveScores = [];

    students.forEach(s => {
      const g = s.grades[period] || { lenguajes: null, saberes: null, etica: null, humano: null };
      const fCalc = calcFormativeRow(g);
      const wCalc = calcWeightedRow(s.weighted[period]);

      if (fCalc.hasAny) capturedFormativeCount++;
      if (fCalc.isComplete) completeFormativeCount++;
      if (wCalc.hasAny) weightedCapturedCount++;

      if (g.lenguajes !== null && g.lenguajes !== '') { sumLenguajes += Number(g.lenguajes); cntLenguajes++; }
      if (g.saberes !== null && g.saberes !== '') { sumSaberes += Number(g.saberes); cntSaberes++; }
      if (g.etica !== null && g.etica !== '') { sumEtica += Number(g.etica); cntEtica++; }
      if (g.humano !== null && g.humano !== '') { sumHumano += Number(g.humano); cntHumano++; }

      totalSumaAll += fCalc.suma;

      // Effective score for ranking: if formative has data, use formative prom; else if weighted has data, use weighted calificacion
      const effective = fCalc.hasAny ? fCalc.prom : (wCalc.hasAny ? wCalc.calificacion : null);
      if (effective !== null) {
        studentEffectiveScores.push({ student: s, score: effective, fProm: fCalc.prom, wScore: wCalc.calificacion });
      }
    });

    const avgLenguajes = cntLenguajes ? sumLenguajes / cntLenguajes : 0;
    const avgSaberes = cntSaberes ? sumSaberes / cntSaberes : 0;
    const avgEtica = cntEtica ? sumEtica / cntEtica : 0;
    const avgHumano = cntHumano ? sumHumano / cntHumano : 0;

    const groupAvg = studentEffectiveScores.length
      ? studentEffectiveScores.reduce((a, b) => a + b.score, 0) / studentEffectiveScores.length
      : 0;

    const sortedScores = [...studentEffectiveScores].sort((a, b) => b.score - a.score);
    const highest = sortedScores[0] || null;
    const lowest = sortedScores[sortedScores.length - 1] || null;

    const approvedCount = studentEffectiveScores.filter(x => x.score >= 6).length;
    const approvalRate = studentEffectiveScores.length ? (approvedCount / studentEffectiveScores.length) * 100 : 0;

    const menCount = students.filter(s => s.gender === 'H').length;
    const womenCount = students.filter(s => s.gender === 'M').length;

    return {
      totalStudents,
      menCount,
      womenCount,
      capturedFormativeCount,
      completeFormativeCount,
      weightedCapturedCount,
      pendingWeightedCount: totalStudents - weightedCapturedCount,
      pendingFormativeCount: totalStudents - completeFormativeCount,
      avgLenguajes,
      avgSaberes,
      avgEtica,
      avgHumano,
      totalSumaAll,
      groupAvg,
      highest,
      lowest,
      approvedCount,
      approvalRate,
      studentEffectiveScores
    };
  }

  // ===================================================================
  // UI RENDERERS
  // ===================================================================

  function renderHeaderAndConfig() {
    const cfg = state.schoolConfig;
    const currentUser = getCurrentUser();
    const isAdmin = currentUser && (currentUser.rol === 'admin' || currentUser.rol === 'director');

    if (isAdmin) {
      document.getElementById('headerTeacherName').textContent = 'Bienvenido, Director General / Administrador';
      document.getElementById('headerAvatarInitials').textContent = 'DIR';
    } else {
      document.getElementById('headerTeacherName').textContent = 'Bienvenida, Profra. ' + cfg.teacher;
      const initials = cfg.teacher.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'CC';
      document.getElementById('headerAvatarInitials').textContent = initials;
    }

    document.getElementById('headerCycleBadge').textContent = cfg.cycle;
    document.getElementById('schoolHeaderLine').textContent = cfg.schoolType + ' ' + cfg.schoolName;
    document.getElementById('cctHeaderLine').textContent = `C.C.T. ${cfg.cct} · ZONA ${cfg.zone} · REGIÓN ${cfg.region} · TEL: ${cfg.phone}`;

    // Actualizar nombres de periodos con el ciclo escolar (REQ 3)
    const cycle = cfg.cycle || '2026 - 2027';
    const optDiag = document.getElementById('optPeriodDiag');
    const optT1 = document.getElementById('optPeriodT1');
    const optT2 = document.getElementById('optPeriodT2');
    const optT3 = document.getElementById('optPeriodT3');

    if (optDiag) optDiag.textContent = `Diagnóstico (${cycle})`;
    if (optT1) optT1.textContent = `Trimestre 1 (${cycle})`;
    if (optT2) optT2.textContent = `Trimestre 2 (${cycle})`;
    if (optT3) optT3.textContent = `Trimestre 3 (${cycle})`;

    const pdfPeriodSelect = document.getElementById('pdfPeriodSelect');
    if (pdfPeriodSelect) {
      const pDiag = pdfPeriodSelect.querySelector('option[value="DIAGNOSTICO"]');
      const pT1 = pdfPeriodSelect.querySelector('option[value="TRIMESTRE_1"]');
      const pT2 = pdfPeriodSelect.querySelector('option[value="TRIMESTRE_2"]');
      const pT3 = pdfPeriodSelect.querySelector('option[value="TRIMESTRE_3"]');
      if (pDiag) pDiag.textContent = `Diagnóstico (${cycle})`;
      if (pT1) pT1.textContent = `Primer Trimestre (${cycle})`;
      if (pT2) pT2.textContent = `Segundo Trimestre (${cycle})`;
      if (pT3) pT3.textContent = `Tercer Trimestre (${cycle})`;
    }

    // Populate Config Form inputs
    document.getElementById('cfgSchoolType').value = cfg.schoolType;
    document.getElementById('cfgSchoolName').value = cfg.schoolName;
    document.getElementById('cfgCct').value = cfg.cct;
    document.getElementById('cfgZone').value = cfg.zone;
    document.getElementById('cfgRegion').value = cfg.region;
    document.getElementById('cfgPhone').value = cfg.phone;
    document.getElementById('cfgAddress').value = cfg.address;
    document.getElementById('cfgTeacher').value = cfg.teacher;
    document.getElementById('cfgCycle').value = cfg.cycle;
    document.getElementById('cfgGroup').value = cfg.group;

    document.getElementById('cfgUsername').value = state.security.username;
    document.getElementById('cfgPassword').value = state.security.password;
  }

  function renderNotifications(stats) {
    const listEl = document.getElementById('notificationsList');
    const badgeEl = document.getElementById('notifBadgeCount');
    if (!listEl || !badgeEl) return;

    const alerts = [];
    if (stats.pendingWeightedCount > 0) {
      alerts.push({
        type: 'warning',
        title: `${stats.pendingWeightedCount} alumnos pendientes en Control Ponderado`,
        desc: 'En la Hoja 2 (100%) están capturados ' + stats.weightedCapturedCount + ' de ' + stats.totalStudents + ' alumnos.',
        target: 'evaluaciones'
      });
    }
    if (stats.pendingFormativeCount > 0) {
      alerts.push({
        type: 'warning',
        title: `${stats.pendingFormativeCount} alumnos con campos formativos incompletos`,
        desc: 'Revisa la tabla de Captura de Calificaciones para completar los 4 campos.',
        target: 'captura'
      });
    }

    // Check students below 6.0 in weighted or formative
    const atRisk = [];
    state.students.forEach(s => {
      const f = calcFormativeRow(s.grades[state.currentPeriod]);
      const w = calcWeightedRow(s.weighted[state.currentPeriod]);
      if ((f.hasAny && f.prom < 6) || (w.hasAny && w.calificacion < 6)) {
        atRisk.push(s.name);
      }
    });

    if (atRisk.length > 0) {
      alerts.push({
        type: 'danger',
        title: `${atRisk.length} alumno(s) con calificación reprobatoria (< 6.0)`,
        desc: atRisk.slice(0, 3).join(', ') + (atRisk.length > 3 ? '...' : ''),
        target: 'evaluaciones'
      });
    }

    alerts.push({
      type: 'success',
      title: 'Base de datos sincronizada',
      desc: `Padrón de ${stats.totalStudents} alumnos de ${state.schoolConfig.group} respaldado localmente.`,
      target: 'reportes'
    });

    badgeEl.textContent = alerts.length;
    listEl.innerHTML = alerts.map(a => {
      const badgeColor = a.type === 'danger' ? 'bg-rose-100 text-rose-800 border-rose-200'
        : a.type === 'warning' ? 'bg-amber-100 text-amber-900 border-amber-200'
        : 'bg-emerald-100 text-emerald-900 border-emerald-200';
      return `
        <div class="p-2.5 rounded-xl border ${badgeColor} flex items-start justify-between gap-2">
          <div>
            <p class="font-bold">${a.title}</p>
            <p class="text-[11px] opacity-85 mt-0.5">${a.desc}</p>
          </div>
          <button type="button" data-goto="${a.target}" class="quick-nav-btn text-[10px] font-bold underline whitespace-nowrap">Ver →</button>
        </div>
      `;
    }).join('');
  }

  function renderDashboard() {
    const stats = computeGroupStats();
    const periodLabels = {
      DIAGNOSTICO: 'Diagnóstico',
      TRIMESTRE_1: 'Trimestre 1',
      TRIMESTRE_2: 'Trimestre 2',
      TRIMESTRE_3: 'Trimestre 3'
    };

    document.getElementById('dashPeriodTag').textContent = `${periodLabels[state.currentPeriod]} · ${state.schoolConfig.cycle}`;
    document.getElementById('kpiGroupAverage').textContent = stats.groupAvg.toFixed(2);
    document.getElementById('kpiApprovalRateBadge').textContent = `${stats.approvalRate.toFixed(1)}% Aprobación`;
    document.getElementById('kpiTotalStudents').textContent = stats.totalStudents;
    document.getElementById('kpiGenderSummaryText').textContent = `Hombres: ${stats.menCount} · Mujeres: ${stats.womenCount} · Total: ${stats.totalStudents}`;
    document.getElementById('kpiCapturedCount').textContent = `${stats.completeFormativeCount} / ${stats.totalStudents}`;
    document.getElementById('kpiCapturedSub').textContent = stats.pendingFormativeCount === 0 ? '4 Campos completos' : `${stats.pendingFormativeCount} con pendientes`;
    document.getElementById('kpiWeightedCapturedCount').textContent = `${stats.weightedCapturedCount} / ${stats.totalStudents}`;
    document.getElementById('kpiPendingCountSub').textContent = `${stats.pendingWeightedCount} pendientes`;

    document.getElementById('kpiHighestScore').textContent = stats.highest ? stats.highest.score.toFixed(2) : '0.00';
    document.getElementById('kpiHighestStudent').textContent = stats.highest ? `${stats.highest.student.no}. ${stats.highest.student.name}` : 'Sin capturas aún';

    document.getElementById('kpiLowestScore').textContent = stats.lowest ? stats.lowest.score.toFixed(2) : '0.00';
    document.getElementById('kpiLowestStudent').textContent = stats.lowest ? `${stats.lowest.student.no}. ${stats.lowest.student.name}` : 'Sin capturas aún';

    document.getElementById('kpiCapturedCardVal').textContent = stats.capturedFormativeCount;
    const capPct = stats.totalStudents ? Math.round((stats.capturedFormativeCount / stats.totalStudents) * 100) : 0;
    document.getElementById('kpiCapturedPctBadge').textContent = `${capPct}% con registro activo`;

    const totalPendingAny = Math.max(stats.pendingFormativeCount, stats.pendingWeightedCount);
    document.getElementById('kpiPendingCardVal').textContent = totalPendingAny;
    document.getElementById('kpiPendingCardDesc').textContent = stats.pendingWeightedCount > 0
      ? `${stats.pendingWeightedCount} por capturar en Control Ponderado`
      : 'Todas las evaluaciones completas';

    // Render Overview Table in Dashboard
    const filterEl = document.getElementById('dashFilterStatus');
    if (filterEl && filterEl.options && filterEl.options[0]) {
      filterEl.options[0].textContent = `Todos los alumnos (${stats.totalStudents})`;
    }
    const filterMode = filterEl ? filterEl.value : 'ALL';
    const query = (state.searchQuery || '').trim().toLowerCase();
    const period = state.currentPeriod || 'DIAGNOSTICO';
    const tbody = document.getElementById('dashOverviewTableBody');

    const filteredStudents = state.students.filter(s => {
      if (query && !s.name.toLowerCase().includes(query) && String(s.no) !== query) return false;
      const f = calcFormativeRow(s.grades[state.currentPeriod]);
      const w = calcWeightedRow(s.weighted[state.currentPeriod]);
      if (filterMode === 'WEIGHTED_CAPTURED') return w.hasAny;
      if (filterMode === 'AT_RISK') return (f.hasAny && f.prom < 6) || (w.hasAny && w.calificacion < 6);
      if (filterMode === 'EXCELLENCE') return (f.hasAny && f.prom >= 8.5) || (w.hasAny && w.calificacion >= 8.5);
      return true;
    });

    tbody.innerHTML = filteredStudents.map(s => {
      const g = s.grades[state.currentPeriod] || {};
      const f = calcFormativeRow(g);
      const w = calcWeightedRow(s.weighted[state.currentPeriod]);

      const wBadge = w.hasAny
        ? `<span class="font-extrabold ${w.calificacion >= 6 ? 'text-emerald-800' : 'text-rose-700'}">${w.calificacion.toFixed(2)}</span> <span class="text-[10px] text-stone-500">(${(w.totalPct * 100).toFixed(1)}%)</span>`
        : `<span class="text-stone-400 italic">Pendiente</span>`;

      const effectiveScore = w.hasAny ? w.calificacion : (f.hasAny ? f.prom : null);
      const statusHtml = effectiveScore === null
        ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold text-[10px]">PENDIENTE</span>`
        : effectiveScore >= 6
          ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">APROBADO</span>`
          : `<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">REPROBADO</span>`;

      return `
        <tr class="hover:bg-white/70 transition">
          <td class="py-2 px-3 font-bold text-stone-700">${s.no}</td>
          <td class="py-2 px-3 font-semibold text-stone-900">${s.name}</td>
          <td class="py-2 px-3 text-center">${g.lenguajes ?? '-'}</td>
          <td class="py-2 px-3 text-center">${g.saberes ?? '-'}</td>
          <td class="py-2 px-3 text-center">${g.etica ?? '-'}</td>
          <td class="py-2 px-3 text-center">${g.humano ?? '-'}</td>
          <td class="py-2 px-3 text-center font-bold text-stone-900">${f.hasAny ? f.prom.toFixed(2) : '-'}</td>
          <td class="py-2 px-3 text-center">${wBadge}</td>
          <td class="py-2 px-3 text-center">${statusHtml}</td>
          <td class="py-2 px-3 text-right">
            <button type="button" data-open-student="${s.id}" class="px-2.5 py-1 rounded-full bg-stone-900/10 hover:bg-stone-900 hover:text-white text-stone-800 font-semibold text-[11px] transition">
              Ver Ficha
            </button>
          </td>
        </tr>
      `;
    }).join('');

    // Cargar asistencias para la gráfica de Dashboard si no están cargadas aún
    if ((!currentAsistenciaRecords || currentAsistenciaRecords.length === 0) && typeof AppDB !== 'undefined') {
      const today = new Date().toISOString().slice(0, 10);
      const idGrp = (state.schoolConfig && state.schoolConfig.id_grupo) || 1;
      AppDB.getAsistencias(idGrp, today).then(res => {
        if (res && res.asistencias && res.asistencias.length > 0) {
          currentAsistenciaRecords = res.asistencias;
          updateDashboardCharts(stats);
        }
      }).catch(() => {});
    }

    updateDashboardCharts(stats);
    renderNotifications(stats);
  }

  function updateDashboardCharts(stats) {
    if (typeof Chart === 'undefined') return;

    // 1. Chart Attendance (Gráfica de Asistencia del Grupo en el Dashboard)
    const ctxAsis = document.getElementById('chartAttendance');
    let presentes = stats.totalStudents;
    let faltas = 0;
    let retardos = 0;
    let justificados = 0;

    if (currentAsistenciaRecords && currentAsistenciaRecords.length > 0) {
      presentes = currentAsistenciaRecords.filter(r => r.estado === 'PRESENTE').length;
      faltas = currentAsistenciaRecords.filter(r => r.estado === 'FALTA').length;
      retardos = currentAsistenciaRecords.filter(r => r.estado === 'RETARDO').length;
      justificados = currentAsistenciaRecords.filter(r => r.estado === 'JUSTIFICADO').length;
    }

    const totalAsis = (presentes + faltas + retardos + justificados) || stats.totalStudents || 1;
    const pctAsis = ((presentes / totalAsis) * 100).toFixed(1);

    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTxt('dashAsisPctBadge', `${pctAsis}%`);
    setTxt('dashChartPresentes', presentes);
    setTxt('dashChartFaltas', faltas);
    setTxt('dashChartRetardos', retardos);
    setTxt('dashChartJustificados', justificados);

    const asisData = [presentes, faltas, retardos, justificados];

    if (charts.attendance) {
      charts.attendance.data.datasets[0].data = asisData;
      charts.attendance.update();
    } else if (ctxAsis) {
      charts.attendance = new Chart(ctxAsis, {
        type: 'doughnut',
        data: {
          labels: ['Presentes', 'Faltas', 'Retardos', 'Justificados'],
          datasets: [{
            data: asisData,
            backgroundColor: ['#10b981', '#f43f5e', '#f59e0b', '#0284c7'],
            borderWidth: 2,
            borderColor: '#faf6f0'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '66%',
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: function(ctx) {
                  const val = ctx.raw || 0;
                  const tot = ctx.dataset.data.reduce((a, b) => a + b, 0);
                  const p = tot ? Math.round((val / tot) * 100) : 0;
                  return ` ${ctx.label}: ${val} (${p}%)`;
                }
              }
            }
          }
        }
      });
    }

    // 2. Chart Distribution (Distribución de Calificaciones)
    const ctxDist = document.getElementById('chartDistribution');
    let r1 = 0, r2 = 0, r3 = 0, r4 = 0; // <6, 6-7.4, 7.5-8.9, 9-10
    stats.studentEffectiveScores.forEach(item => {
      const sc = item.score;
      if (sc < 6) r1++;
      else if (sc < 7.5) r2++;
      else if (sc < 9.0) r3++;
      else r4++;
    });

    if (charts.distribution) {
      charts.distribution.data.datasets[0].data = [r1, r2, r3, r4];
      charts.distribution.update();
    } else if (ctxDist) {
      charts.distribution = new Chart(ctxDist, {
        type: 'doughnut',
        data: {
          labels: ['Reprobado (<6.0)', 'Suficiente (6.0-7.4)', 'Bueno (7.5-8.9)', 'Excelente (9.0-10)'],
          datasets: [{
            data: [r1, r2, r3, r4],
            backgroundColor: ['#dc2626', '#d97706', '#2c2520', '#178a68'],
            borderWidth: 2,
            borderColor: '#faf6f0'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } }
          }
        }
      });
    }

    // 3. Chart Comparison (Comparación entre Evaluaciones: Campos vs Ponderado en los alumnos con ambos o general)
    const ctxComp = document.getElementById('chartComparison');
    const sampleStudents = state.students.slice(0, 8);
    const compLabels = sampleStudents.map(s => `No.${s.no}`);
    const compFormative = sampleStudents.map(s => calcFormativeRow(s.grades[state.currentPeriod]).prom);
    const compWeighted = sampleStudents.map(s => {
      const w = calcWeightedRow(s.weighted[state.currentPeriod]);
      return w.hasAny ? Number(w.calificacion.toFixed(2)) : 0;
    });

    if (charts.comparison) {
      charts.comparison.data.labels = compLabels;
      charts.comparison.data.datasets[0].data = compFormative;
      charts.comparison.data.datasets[1].data = compWeighted;
      charts.comparison.update();
    } else if (ctxComp) {
      charts.comparison = new Chart(ctxComp, {
        type: 'bar',
        data: {
          labels: compLabels,
          datasets: [
            {
              label: 'Prom. Campos Formativos',
              data: compFormative,
              backgroundColor: '#2c2520',
              borderRadius: 6
            },
            {
              label: 'Control Ponderado (100%)',
              data: compWeighted,
              backgroundColor: '#178a68',
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
          scales: { y: { min: 0, max: 10 } }
        }
      });
    }

    // 4. Chart Trend (Promedios del grupo por No. de lista)
    const ctxTrend = document.getElementById('chartStudentTrend');
    const trendLabels = state.students.map(s => s.no);
    const trendValues = state.students.map(s => {
      const f = calcFormativeRow(s.grades[state.currentPeriod]);
      const w = calcWeightedRow(s.weighted[state.currentPeriod]);
      return f.hasAny ? f.prom : (w.hasAny ? Number(w.calificacion.toFixed(2)) : 0);
    });

    if (charts.trend) {
      charts.trend.data.labels = trendLabels;
      charts.trend.data.datasets[0].data = trendValues;
      charts.trend.update();
    } else if (ctxTrend) {
      charts.trend = new Chart(ctxTrend, {
        type: 'line',
        data: {
          labels: trendLabels,
          datasets: [{
            label: 'Promedio por No. Lista',
            data: trendValues,
            borderColor: '#178a68',
            backgroundColor: 'rgba(23, 138, 104, 0.16)',
            fill: true,
            tension: 0.35,
            pointRadius: 2.5
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { min: 0, max: 10 } }
        }
      });
    }
  }

  // ===================================================================
  // SECTION 2 RENDERER: GESTIÓN DE ALUMNOS
  // ===================================================================
  function renderStudentDirectory() {
    const searchVal = (document.getElementById('studentDirectorySearch').value || state.searchQuery || '').trim().toLowerCase();
    const gradeFilter = document.getElementById('studentGradeFilter').value;
    const genderFilter = document.getElementById('studentGenderFilter').value;

    const filtered = state.students.filter(s => {
      if (searchVal && !s.name.toLowerCase().includes(searchVal) && String(s.no) !== searchVal) return false;
      if (gradeFilter !== 'ALL' && s.group !== gradeFilter) return false;
      if (genderFilter !== 'ALL' && s.gender !== genderFilter) return false;
      return true;
    });

    const tbody = document.getElementById('studentDirectoryTableBody');
    tbody.innerHTML = filtered.map(s => {
      const f = calcFormativeRow(s.grades[state.currentPeriod]);
      const w = calcWeightedRow(s.weighted[state.currentPeriod]);

      return `
        <tr class="hover:bg-white/80 transition">
          <td class="py-2.5 px-3 font-bold text-stone-800">${s.no}</td>
          <td class="py-2.5 px-3">
            <div class="font-bold text-stone-900">${s.name}</div>
            ${s.notes ? `<div class="text-[11px] text-stone-500">${s.notes}</div>` : ''}
          </td>
          <td class="py-2.5 px-3 text-center">
            <span class="px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-800 font-semibold text-[11px]">${s.group}</span>
          </td>
          <td class="py-2.5 px-3 text-center font-semibold text-stone-700">${s.gender === 'M' ? 'Mujer' : 'Hombre'}</td>
          <td class="py-2.5 px-3 text-center font-bold text-stone-900">${f.hasAny ? f.prom.toFixed(2) : '-'}</td>
          <td class="py-2.5 px-3 text-center font-bold ${w.hasAny ? (w.calificacion >= 6 ? 'text-emerald-800' : 'text-rose-700') : 'text-stone-400'}">
            ${w.hasAny ? w.calificacion.toFixed(2) : 'Pendiente'}
          </td>
          <td class="py-2.5 px-3 text-right space-x-1 whitespace-nowrap">
            <button type="button" data-open-student="${s.id}" class="px-2.5 py-1 rounded-full bg-stone-900 text-white text-[11px] font-semibold hover:bg-stone-800">
              Consultar
            </button>
            <button type="button" data-open-incident="${s.id}" class="px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-bold hover:bg-amber-200 transition">
              📋 Bitácora ${(s.incidents && s.incidents.length > 0) ? `(${s.incidents.length})` : ''}
            </button>
            <button type="button" data-edit-student="${s.id}" class="px-2.5 py-1 rounded-full bg-white border border-stone-300 text-stone-800 text-[11px] font-semibold hover:bg-stone-100">
              Editar
            </button>
            <button type="button" data-delete-student="${s.id}" class="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold hover:bg-rose-100">
              Eliminar
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  // ===================================================================
  // SECTION: CONTROL DE ASISTENCIA Y JUSTIFICANTES DE ALUMNOS
  // ===================================================================
  let currentAsistenciaRecords = [];
  let currentAsistenciaFilter = 'ALL';
  let currentAsistenciaSearch = '';

  async function renderAsistenciaView() {
    const tbody = document.getElementById('asistenciaTableBody');
    if (!tbody) return;

    const grpBadge = document.getElementById('asistenciaGrupoBadge');
    if (grpBadge) {
      grpBadge.textContent = `${state.schoolConfig.group || 'Grupo'} · Ciclo Escolar ${state.schoolConfig.cycle || '2026 - 2027'}`;
    }

    // Modo Auditoría de Dirección
    const currentUser = getCurrentUser();
    const isAdmin = currentUser && (currentUser.rol === 'admin' || currentUser.rol === 'director');
    const adminNotice = document.getElementById('asistenciaAdminNotice');
    const adminNoticeText = document.getElementById('asistenciaAdminNoticeText');
    if (adminNotice) {
      if (isAdmin) {
        adminNotice.classList.remove('hidden');
        if (adminNoticeText) {
          adminNoticeText.textContent = `Visualizando y auditando asistencias del grupo ${state.schoolConfig.group} (${state.schoolConfig.teacher}). Puedes registrar justificantes o modificar estados directamente.`;
        }
      } else {
        adminNotice.classList.add('hidden');
      }
    }

    // Fecha seleccionada
    const fechaInput = document.getElementById('asistenciaFechaInput');
    if (fechaInput && !fechaInput.value) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      fechaInput.value = `${yyyy}-${mm}-${dd}`;
    }
    const fecha = fechaInput ? fechaInput.value : new Date().toISOString().slice(0, 10);
    const idGrupo = (state.schoolConfig && state.schoolConfig.id_grupo) || 1;

    // Cargar asistencias desde backend MySQL o localStorage
    if (typeof AppDB !== 'undefined') {
      try {
        const res = await AppDB.getAsistencias(idGrupo, fecha);
        if (res && res.asistencias && res.asistencias.length > 0) {
          currentAsistenciaRecords = res.asistencias.map(a => ({
            id_alumno: a.id_alumno,
            numero_lista: a.numero_lista,
            nombre_completo: a.nombre_completo,
            genero: a.genero,
            estado: a.estado || 'PRESENTE',
            motivo_justificante: a.motivo_justificante || '',
            registrado_por: a.registrado_por || state.schoolConfig.teacher,
            acumulado: a.acumulado || { total_presentes: 0, total_faltas: 0, total_retardos: 0, total_justificados: 0, total_dias: 0 }
          }));
        } else {
          currentAsistenciaRecords = (state.students || []).map(s => ({
            id_alumno: s.id_bd || Number(String(s.id).replace('stu_', '')) || s.no,
            numero_lista: s.no,
            nombre_completo: s.name,
            genero: s.gender,
            estado: 'PRESENTE',
            motivo_justificante: '',
            registrado_por: state.schoolConfig.teacher,
            acumulado: { total_presentes: 0, total_faltas: 0, total_retardos: 0, total_justificados: 0, total_dias: 0 }
          }));
        }
      } catch (err) {
        console.warn('Error obteniendo asistencias:', err);
      }
    }

    updateAsistenciaKPIsAndTable();
  }

  function updateAsistenciaKPIsAndTable() {
    const tbody = document.getElementById('asistenciaTableBody');
    if (!tbody) return;

    const total = currentAsistenciaRecords.length;
    const presentes = currentAsistenciaRecords.filter(r => r.estado === 'PRESENTE').length;
    const faltas = currentAsistenciaRecords.filter(r => r.estado === 'FALTA').length;
    const retardos = currentAsistenciaRecords.filter(r => r.estado === 'RETARDO').length;
    const justificados = currentAsistenciaRecords.filter(r => r.estado === 'JUSTIFICADO').length;
    const pct = total > 0 ? ((presentes / total) * 100).toFixed(1) : '100.0';

    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTxt('kpiAsisTotal', total);
    setTxt('kpiAsisPresentes', presentes);
    setTxt('kpiAsisPctPresentes', `${pct}%`);
    setTxt('kpiAsisFaltas', faltas);
    setTxt('kpiAsisRetardos', retardos);
    setTxt('kpiAsisJustificados', justificados);
    setTxt('kpiAsisPorcentaje', `${pct}%`);

    setTxt('countFilterAll', total);
    setTxt('countFilterPresentes', presentes);
    setTxt('countFilterFaltas', faltas);
    setTxt('countFilterRetardos', retardos);
    setTxt('countFilterJustificados', justificados);

    // Actualizar también la gráfica y badges del Dashboard de Inicio
    setTxt('dashAsisPctBadge', `${pct}%`);
    setTxt('dashChartPresentes', presentes);
    setTxt('dashChartFaltas', faltas);
    setTxt('dashChartRetardos', retardos);
    setTxt('dashChartJustificados', justificados);

    if (typeof charts !== 'undefined' && charts.attendance) {
      charts.attendance.data.datasets[0].data = [presentes, faltas, retardos, justificados];
      charts.attendance.update();
    }

    const query = currentAsistenciaSearch.trim().toLowerCase();
    const filtered = currentAsistenciaRecords.filter(r => {
      if (query && !r.nombre_completo.toLowerCase().includes(query) && String(r.numero_lista) !== query) {
        return false;
      }
      if (currentAsistenciaFilter !== 'ALL' && r.estado !== currentAsistenciaFilter) {
        return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="py-6 text-center text-stone-500">
            No se encontraron alumnos que coincidan con el filtro actual.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(r => {
      const isPresente = r.estado === 'PRESENTE';
      const isFalta = r.estado === 'FALTA';
      const isRetardo = r.estado === 'RETARDO';
      const isJustificado = r.estado === 'JUSTIFICADO';

      const btnClassP = isPresente
        ? 'bg-emerald-700 text-white font-bold shadow-sm'
        : 'bg-stone-100 hover:bg-emerald-50 text-emerald-800 font-medium';
      const btnClassF = isFalta
        ? 'bg-rose-700 text-white font-bold shadow-sm'
        : 'bg-stone-100 hover:bg-rose-50 text-rose-800 font-medium';
      const btnClassR = isRetardo
        ? 'bg-amber-600 text-white font-bold shadow-sm'
        : 'bg-stone-100 hover:bg-amber-50 text-amber-800 font-medium';
      const btnClassJ = isJustificado
        ? 'bg-sky-700 text-white font-bold shadow-sm'
        : 'bg-stone-100 hover:bg-sky-50 text-sky-800 font-medium';

      let motivoHtml = '<span class="text-stone-400 text-[11px]">-</span>';
      if (isJustificado) {
        const text = r.motivo_justificante ? (r.motivo_justificante.length > 32 ? r.motivo_justificante.slice(0, 32) + '...' : r.motivo_justificante) : 'Justificado con folio';
        motivoHtml = `
          <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-100 text-sky-900 border border-sky-300 font-bold text-[11px]" title="${r.motivo_justificante || ''}">
            <span>🩺</span>
            <span>${text}</span>
          </div>
        `;
      } else if (isFalta) {
        motivoHtml = '<span class="text-rose-700 font-semibold text-[11px] italic">Inasistencia no justificada</span>';
      } else if (isRetardo) {
        motivoHtml = '<span class="text-amber-800 font-semibold text-[11px]">Retardo registrado</span>';
      } else if (isPresente) {
        motivoHtml = '<span class="text-emerald-700 font-medium text-[11px]">Asistencia regular</span>';
      }

      const ac = r.acumulado || { total_presentes: 0, total_faltas: 0, total_retardos: 0, total_justificados: 0 };
      const historialHtml = `
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 font-mono text-[10px]">
          <span class="text-emerald-700 font-bold" title="Presentes">P:${ac.total_presentes || 0}</span>·
          <span class="text-rose-700 font-bold" title="Faltas">F:${ac.total_faltas || 0}</span>·
          <span class="text-amber-700 font-bold" title="Retardos">R:${ac.total_retardos || 0}</span>·
          <span class="text-sky-700 font-bold" title="Justificados">J:${ac.total_justificados || 0}</span>
        </span>
      `;

      return `
        <tr class="hover:bg-amber-50/30 transition">
          <td class="py-2.5 px-3 font-bold text-center text-stone-700">${r.numero_lista}</td>
          <td class="py-2.5 px-3">
            <div class="font-bold text-stone-900">${r.nombre_completo}</div>
            <div class="text-[10px] text-stone-500 font-medium">${r.genero === 'M' ? 'Mujer' : 'Hombre'}</div>
          </td>
          <td class="py-2 px-2 text-center">
            <div class="inline-flex items-center gap-1 bg-stone-200/60 p-0.5 rounded-full text-[11px]">
              <button type="button" data-asis-set="${r.id_alumno}" data-asis-val="PRESENTE" title="Marcar Presente" class="px-2 py-0.5 rounded-full transition cursor-pointer ${btnClassP}">
                ✓ P
              </button>
              <button type="button" data-asis-set="${r.id_alumno}" data-asis-val="FALTA" title="Marcar Falta" class="px-2 py-0.5 rounded-full transition cursor-pointer ${btnClassF}">
                ✕ F
              </button>
              <button type="button" data-asis-set="${r.id_alumno}" data-asis-val="RETARDO" title="Marcar Retardo" class="px-2 py-0.5 rounded-full transition cursor-pointer ${btnClassR}">
                ⏰ R
              </button>
              <button type="button" data-asis-set="${r.id_alumno}" data-asis-val="JUSTIFICADO" title="Marcar Justificado" class="px-2 py-0.5 rounded-full transition cursor-pointer ${btnClassJ}">
                📋 J
              </button>
            </div>
          </td>
          <td class="py-2.5 px-3">${motivoHtml}</td>
          <td class="py-2.5 px-3 text-center">${historialHtml}</td>
          <td class="py-2.5 px-3 text-right">
            <button
              type="button"
              data-open-justificante="${r.id_alumno}"
              data-nombre-alumno="${r.nombre_completo}"
              data-no-alumno="${r.numero_lista}"
              data-motivo="${r.motivo_justificante || ''}"
              class="px-3 py-1 rounded-full bg-sky-800 hover:bg-sky-900 text-white font-bold text-[11px] shadow-sm transition cursor-pointer inline-flex items-center gap-1"
            >
              <span>+ Justificante</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function openJustificanteModal(idAlumno, nombreAlumno, noAlumno, motivoActual) {
    const modal = document.getElementById('modalJustificante');
    if (!modal) return;

    document.getElementById('justificanteIdAlumno').value = idAlumno;
    document.getElementById('justificanteNoListaBadge').textContent = `#${noAlumno}`;
    document.getElementById('justificanteNombreAlumno').textContent = nombreAlumno;
    document.getElementById('justificanteGrupoText').textContent = `${state.schoolConfig.group || ''} · ${state.schoolConfig.cycle || ''}`;

    const fechaInput = document.getElementById('asistenciaFechaInput');
    const selectedDate = fechaInput ? fechaInput.value : new Date().toISOString().slice(0, 10);
    document.getElementById('justificanteFecha').value = selectedDate;

    document.getElementById('justificanteMotivoDetalle').value = motivoActual || '';

    const u = getCurrentUser();
    const docName = (u && u.nombre) || state.schoolConfig.teacher || 'Docente Titular';
    document.getElementById('justificanteAutorizadoPor').value = docName;

    modal.classList.remove('hidden');
  }

  const closeJustificanteModal = () => {
    document.getElementById('modalJustificante')?.classList.add('hidden');
  };

  // --- REPORTE OFICIAL DE ASISTENCIA EN PDF ---
  function generateAsistenciaPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      showToast('Librería PDF no disponible en este momento.');
      return;
    }

    const { jsPDF } = window.jspdf;
    const cfg = state.schoolConfig || {};
    const fecha = document.getElementById('asistenciaFechaInput')?.value || new Date().toISOString().slice(0, 10);

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });

    // Encabezado Institucional
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(cfg.schoolType || 'ESCUELA PRIMARIA FEDERAL', 108, 15, { align: 'center' });
    doc.setFontSize(12);
    doc.text(cfg.schoolName || 'SALVADOR ZUBIRÁN ANCHONDO', 108, 21, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(`C.C.T. ${cfg.cct || '19DPR1140Z'}   |   ZONA ESCOLAR ${cfg.zone || 'No. 114'}   |   REGIÓN ${cfg.region || 'No. 6'}   |   TEL. ${cfg.phone || '81 81 48 58 08'}`, 108, 26, { align: 'center' });
    doc.text(cfg.address || 'MONTERREY, NUEVO LEÓN', 108, 30, { align: 'center' });

    doc.setDrawColor(44, 37, 32);
    doc.setLineWidth(0.6);
    doc.line(14, 33, 202, 33);

    // Título del Reporte
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('REPORTE OFICIAL DE ASISTENCIA DIARIA Y JUSTIFICANTES', 108, 39, { align: 'center' });

    // Meta datos del día
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(`Fecha del Pase de Lista: ${fecha}      |      Grado y Grupo: ${cfg.group || '6° A'}      |      Ciclo Escolar: ${cfg.cycle || '2026 - 2027'}`, 14, 45);
    doc.text(`Docente Titular: ${cfg.teacher || 'Profra. Claudia Chavarría'}`, 14, 50);

    // Resumen numérico
    const total = currentAsistenciaRecords.length || state.students.length;
    const presentes = currentAsistenciaRecords.filter(r => r.estado === 'PRESENTE').length;
    const faltas = currentAsistenciaRecords.filter(r => r.estado === 'FALTA').length;
    const retardos = currentAsistenciaRecords.filter(r => r.estado === 'RETARDO').length;
    const justificados = currentAsistenciaRecords.filter(r => r.estado === 'JUSTIFICADO').length;
    const pct = total > 0 ? ((presentes / total) * 100).toFixed(1) : '100.0';

    doc.setFillColor(245, 245, 240);
    doc.roundedRect(14, 53, 188, 9, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(`Matrícula Total: ${total}   |   Presentes: ${presentes} (${pct}%)   |   Faltas: ${faltas}   |   Retardos: ${retardos}   |   Justificados: ${justificados}`, 108, 59, { align: 'center' });

    // Tabla de Asistencia
    const tableData = currentAsistenciaRecords.map(r => {
      let estadoTxt = r.estado;
      const ac = r.acumulado || {};
      const hist = `P:${ac.total_presentes || 0} F:${ac.total_faltas || 0} J:${ac.total_justificados || 0}`;
      const motivo = r.motivo_justificante || (r.estado === 'PRESENTE' ? 'Asistencia regular' : (r.estado === 'FALTA' ? 'Sin justificar' : (r.estado === 'RETARDO' ? 'Retardo' : 'Justificado')));

      return [
        r.numero_lista,
        r.nombre_completo,
        r.genero === 'M' ? 'M' : 'H',
        estadoTxt,
        motivo,
        hist
      ];
    });

    doc.autoTable({
      startY: 65,
      theme: 'grid',
      styles: { fontSize: 7.5, cellPadding: 1.8, overflow: 'linebreak' },
      headStyles: { fillColor: [44, 37, 32], textColor: [255, 255, 255], fontStyle: 'bold', halign: 'center' },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 70 },
        2: { cellWidth: 10, halign: 'center' },
        3: { cellWidth: 26, halign: 'center', fontStyle: 'bold' },
        4: { cellWidth: 50 },
        5: { cellWidth: 22, halign: 'center', fontSize: 7 }
      },
      head: [['No.', 'NOMBRE DEL ALUMNO', 'GÉN.', 'ESTADO', 'OBSERVACIÓN / JUSTIFICANTE', 'HISTORIAL']],
      body: tableData,
      didParseCell: function(data) {
        if (data.section === 'body' && data.column.index === 3) {
          const val = data.cell.raw;
          if (val === 'PRESENTE') {
            data.cell.styles.textColor = [16, 120, 70];
          } else if (val === 'FALTA') {
            data.cell.styles.textColor = [190, 30, 30];
          } else if (val === 'RETARDO') {
            data.cell.styles.textColor = [180, 110, 0];
          } else if (val === 'JUSTIFICADO') {
            data.cell.styles.textColor = [14, 116, 170];
          }
        }
      }
    });

    const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 24 : 220;
    const signY = Math.min(finalY, 248);

    // Firmas
    doc.setDrawColor(100, 100, 100);
    doc.setLineWidth(0.4);
    doc.line(25, signY, 85, signY);
    doc.line(125, signY, 185, signY);

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text(cfg.teacher || 'Docente Titular', 55, signY + 5, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.text('Docente Frente a Grupo', 55, signY + 9, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.text('Dirección Escolar', 155, signY + 5, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.text('Firma y Sello Oficial', 155, signY + 9, { align: 'center' });

    const safeFilename = `Reporte_Asistencia_${(cfg.group || 'Grupo').replace(/[^a-zA-Z0-9]/g, '_')}_${fecha}.pdf`;
    doc.save(safeFilename);
    showToast(`✓ Reporte PDF de asistencia descargado: ${safeFilename}`);
  }

  // --- REINICIO Y RESTABLECIMIENTO DE REGISTROS (CALIFICAR TODO DE 0) ---
  let lastClearedBackup = null;

  function openLimpiarCalificacionesModal() {
    const modal = document.getElementById('modalConfirmarLimpiarCalificaciones');
    if (!modal) return;
    const selPeriod = document.getElementById('globalPeriodSelect');
    const periodName = selPeriod?.options[selPeriod.selectedIndex]?.text || state.currentPeriod;
    const txtPeriodo = document.getElementById('txtPeriodoLimpiarNombre');
    if (txtPeriodo) txtPeriodo.textContent = periodName;
    modal.classList.remove('hidden');
  }

  function closeLimpiarCalificacionesModal() {
    document.getElementById('modalConfirmarLimpiarCalificaciones')?.classList.add('hidden');
  }

  function executeLimpiarCalificaciones() {
    // 1. Respaldar calificaciones previas para que el usuario pueda "Restablecer lo que recién borró"
    try {
      lastClearedBackup = JSON.parse(JSON.stringify(state.students));
      localStorage.setItem('sicep_backup_recien_borrado', JSON.stringify(lastClearedBackup));
    } catch (e) {}

    const alcance = document.querySelector('input[name="rdoLimpiarAlcance"]:checked')?.value || 'PERIODO_ACTUAL';
    const period = state.currentPeriod;

    if (alcance === 'PERIODO_ACTUAL') {
      state.students.forEach(s => {
        if (!s.grades) s.grades = {};
        s.grades[period] = { lenguajes: null, saberes: null, etica: null, humano: null };
        if (!s.weighted) s.weighted = {};
        s.weighted[period] = { examen: null, tareas: null, trabajos: null, muestreos: null, proyectos: null, participacion: null, disciplina: null };
      });
      saveState(true, `Calificaciones del periodo ${period} restablecidas a 0`);
    } else {
      const allPeriods = ['DIAGNOSTICO', 'TRIMESTRE_1', 'TRIMESTRE_2', 'TRIMESTRE_3'];
      state.students.forEach(s => {
        if (!s.grades) s.grades = {};
        if (!s.weighted) s.weighted = {};
        allPeriods.forEach(p => {
          s.grades[p] = { lenguajes: null, saberes: null, etica: null, humano: null };
          s.weighted[p] = { examen: null, tareas: null, trabajos: null, muestreos: null, proyectos: null, participacion: null, disciplina: null };
        });
      });
      saveState(true, 'Todas las calificaciones del ciclo escolar restablecidas a 0');
    }

    closeLimpiarCalificacionesModal();
    renderAllActiveViews();
    showToast('✓ Calificaciones restablecidas a 0. Listo para calificar nuevamente.');
  }

  function restoreRecienBorrado() {
    let backup = lastClearedBackup;
    if (!backup) {
      try {
        const saved = localStorage.getItem('sicep_backup_recien_borrado');
        if (saved) backup = JSON.parse(saved);
      } catch (e) {}
    }

    if (!backup || !Array.isArray(backup) || backup.length === 0) {
      showToast('⚠️ No hay calificaciones borradas recientemente para restablecer');
      return;
    }

    let countRestored = 0;
    backup.forEach(savedStu => {
      const target = state.students.find(s => s.id === savedStu.id || s.no === savedStu.no);
      if (target) {
        if (savedStu.grades) target.grades = JSON.parse(JSON.stringify(savedStu.grades));
        if (savedStu.weighted) target.weighted = JSON.parse(JSON.stringify(savedStu.weighted));
        countRestored++;
      }
    });

    saveState(true, `Restablecidas las calificaciones de ${countRestored} alumnos`);
    renderAllActiveViews();
    showToast(`✓ Se han restablecido las calificaciones de ${countRestored} alumnos que se habían borrado`);
  }

  function setGradeInputMode(mode) {
    if (mode !== 'decimal' && mode !== 'entero') mode = 'decimal';
    state.gradeInputMode = mode;
    localStorage.setItem('SICEP_GRADE_INPUT_MODE', mode);

    renderCapturaTable();
    renderWeightedTable();

    const modeName = mode === 'entero' ? 'Números Enteros (8)' : 'Números Decimales (8.5)';
    showToast(`✓ Formato de captura: ${modeName}`);
  }

  // ===================================================================
  // SECTION 3 RENDERER: CAPTURA DE CALIFICACIONES (CAMPOS FORMATIVOS)
  // ===================================================================
  function renderCapturaTable() {
    const filterEl = document.getElementById('capturaFilterSelect');
    if (filterEl && filterEl.options && filterEl.options[0]) {
      filterEl.options[0].textContent = `Mostrar todos (${state.students.length})`;
    }
    const filterMode = filterEl ? filterEl.value : 'ALL';
    const query = (state.searchQuery || '').trim().toLowerCase();
    const period = state.currentPeriod || 'DIAGNOSTICO';

    const isEntero = (state.gradeInputMode === 'entero');
    const stepVal = isEntero ? "1" : "0.1";

    // Actualizar estilo visual de los botones de modo de captura
    const btnDec = document.getElementById('btnGradeModeDecimal');
    const btnEnt = document.getElementById('btnGradeModeEntero');
    if (btnDec && btnEnt) {
      if (isEntero) {
        btnDec.className = 'px-2.5 py-1 rounded-full text-stone-600 hover:text-stone-900 transition text-[11px] cursor-pointer';
        btnEnt.className = 'px-2.5 py-1 rounded-full bg-emerald-800 text-white font-bold transition text-[11px] shadow-sm cursor-pointer';
      } else {
        btnDec.className = 'px-2.5 py-1 rounded-full bg-emerald-800 text-white font-bold transition text-[11px] shadow-sm cursor-pointer';
        btnEnt.className = 'px-2.5 py-1 rounded-full text-stone-600 hover:text-stone-900 transition text-[11px] cursor-pointer';
      }
    }

    const formatVal = (v) => {
      if (v === null || v === undefined) return '';
      return isEntero ? Math.round(v) : v;
    };

    const filtered = (state.students || []).filter(s => {
      if (query && !s.name.toLowerCase().includes(query) && String(s.no) !== query) return false;
      const g = (s.grades && s.grades[period]) ? s.grades[period] : { lenguajes: null, saberes: null, etica: null, humano: null };
      const f = calcFormativeRow(g);
      if (filterMode === 'PENDING') return !f.isComplete;
      if (filterMode === 'COMPLETE') return f.isComplete;
      if (filterMode === 'REPROBADO') return f.hasAny && f.prom < 6;
      return true;
    });

    const tbody = document.getElementById('capturaTableBody');
    if (!tbody) return;
    tbody.innerHTML = filtered.map(s => {
      const g = (s.grades && s.grades[period]) ? s.grades[period] : { lenguajes: null, saberes: null, etica: null, humano: null };
      const f = calcFormativeRow(g);

      const statusChip = f.isComplete
        ? `<span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">✓ Capturado</span>`
        : `<span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">⏳ Pendiente</span>`;

      return `
        <tr class="hover:bg-amber-50/40 transition" data-student-row="${s.id}">
          <td class="py-2 px-3 text-center font-bold text-stone-700">${s.no}</td>
          <td class="py-2 px-3 font-semibold text-stone-900">
            <button type="button" data-open-student="${s.id}" class="text-left hover:underline">${s.name}</button>
          </td>
          <td class="py-1.5 px-2 text-center">
            <input
              type="number" step="${stepVal}" min="0" max="10"
              data-cap-id="${s.id}" data-cap-field="lenguajes"
              value="${formatVal(g.lenguajes)}"
              placeholder="-"
              class="cream-input w-20 text-center rounded-lg py-1.5 px-2 text-xs"
            />
          </td>
          <td class="py-1.5 px-2 text-center">
            <input
              type="number" step="${stepVal}" min="0" max="10"
              data-cap-id="${s.id}" data-cap-field="saberes"
              value="${formatVal(g.saberes)}"
              placeholder="-"
              class="cream-input w-20 text-center rounded-lg py-1.5 px-2 text-xs"
            />
          </td>
          <td class="py-1.5 px-2 text-center">
            <input
              type="number" step="${stepVal}" min="0" max="10"
              data-cap-id="${s.id}" data-cap-field="etica"
              value="${formatVal(g.etica)}"
              placeholder="-"
              class="cream-input w-20 text-center rounded-lg py-1.5 px-2 text-xs"
            />
          </td>
          <td class="py-1.5 px-2 text-center">
            <input
              type="number" step="${stepVal}" min="0" max="10"
              data-cap-id="${s.id}" data-cap-field="humano"
              value="${formatVal(g.humano)}"
              placeholder="-"
              class="cream-input w-20 text-center rounded-lg py-1.5 px-2 text-xs"
            />
          </td>
          <td id="cap-sum-${s.id}" class="py-2 px-3 text-center font-bold text-stone-900 bg-stone-100/80">${f.suma.toFixed(1)}</td>
          <td id="cap-prom-${s.id}" class="py-2 px-3 text-center font-extrabold ${f.prom >= 6 ? 'text-emerald-800' : (f.hasAny ? 'text-rose-700' : 'text-stone-500')} bg-emerald-50/60">${f.prom.toFixed(2)}</td>
          <td id="cap-status-${s.id}" class="py-2 px-3 text-center">${statusChip}</td>
        </tr>
      `;
    }).join('');

    updateCapturaSummaryStrip();
  }

  function updateCapturaSummaryStrip() {
    const stats = computeGroupStats();
    document.getElementById('capAvgLenguajes').textContent = stats.avgLenguajes.toFixed(2);
    document.getElementById('capAvgSaberes').textContent = stats.avgSaberes.toFixed(2);
    document.getElementById('capAvgEtica').textContent = stats.avgEtica.toFixed(2);
    document.getElementById('capAvgHumano').textContent = stats.avgHumano.toFixed(2);
    document.getElementById('capTotalSumGroup').textContent = stats.totalSumaAll.toFixed(1);
    document.getElementById('capTotalAvgGroup').textContent = (stats.totalStudents ? (stats.totalSumaAll / stats.totalStudents / 4) : 0).toFixed(2);
  }

  // ===================================================================
  // SECTION 4 RENDERER: CONTROL DE EVALUACIÓN Y PONDERACIONES (100%)
  // ===================================================================
  function renderWeightedTable() {
    const filterEl = document.getElementById('evalWeightedFilter');
    if (filterEl && filterEl.options && filterEl.options[0]) {
      filterEl.options[0].textContent = `Todos los alumnos (${state.students.length})`;
    }
    const lblSim = document.getElementById('lblSimulateGroupCount');
    if (lblSim) {
      lblSim.textContent = `⚡ Simular Grupo Completo (${state.students.length})`;
    }

    const isEntero = (state.gradeInputMode === 'entero');
    const stepVal = isEntero ? "1" : "0.5";

    const btnEvalDec = document.getElementById('btnEvalModeDecimal');
    const btnEvalEnt = document.getElementById('btnEvalModeEntero');
    if (btnEvalDec && btnEvalEnt) {
      if (isEntero) {
        btnEvalDec.className = 'px-2.5 py-1 rounded-full text-stone-600 hover:text-stone-900 transition text-[11px] cursor-pointer';
        btnEvalEnt.className = 'px-2.5 py-1 rounded-full bg-amber-800 text-white font-bold transition text-[11px] shadow-sm cursor-pointer';
      } else {
        btnEvalDec.className = 'px-2.5 py-1 rounded-full bg-amber-800 text-white font-bold transition text-[11px] shadow-sm cursor-pointer';
        btnEvalEnt.className = 'px-2.5 py-1 rounded-full text-stone-600 hover:text-stone-900 transition text-[11px] cursor-pointer';
      }
    }

    const filterMode = filterEl ? filterEl.value : 'ALL';
    const query = (state.searchQuery || '').trim().toLowerCase();
    const period = state.currentPeriod || 'DIAGNOSTICO';

    const filtered = (state.students || []).filter(s => {
      if (query && !s.name.toLowerCase().includes(query) && String(s.no) !== query) return false;
      const w = (s.weighted && s.weighted[period]) ? s.weighted[period] : null;
      const calcW = calcWeightedRow(w);
      if (filterMode === 'CAPTURED') return w.hasAny;
      if (filterMode === 'PENDING') return !w.hasAny;
      if (filterMode === 'APROBADO') return w.hasAny && w.estatus === 'APROBADO';
      if (filterMode === 'REPROBADO') return w.hasAny && w.estatus === 'REPROBADO';
      return true;
    });

    const tbody = document.getElementById('weightedTableBody');
    tbody.innerHTML = filtered.map(s => {
      const w = s.weighted[period] || { examen: null, tareas: null, trabajos: null, muestreos: null, proyectos: null, participacion: null, disciplina: null };
      const c = calcWeightedRow(w);

      return `
        <tr class="hover:bg-amber-50/40 transition" data-weighted-row="${s.id}">
          <td class="py-1.5 px-2 text-center font-bold text-stone-700">${s.no}</td>
          <td class="py-1.5 px-2 font-semibold text-stone-900 whitespace-nowrap">
            <button type="button" data-open-student="${s.id}" class="hover:underline text-left">${s.name}</button>
          </td>

          <!-- Examen (Max 20 -> 30%) -->
          <td class="py-1 px-1.5 text-center">
            <input type="number" step="1" min="0" max="20" data-w-id="${s.id}" data-w-field="examen" data-w-max="20"
              value="${w.examen !== null && w.examen !== undefined ? w.examen : ''}" placeholder="-"
              class="cream-input w-14 text-center rounded py-1 px-1 text-[11px]" />
          </td>
          <td id="w-pct-examen-${s.id}" class="py-1 px-1.5 text-center font-semibold text-stone-700 bg-stone-100/70">
            ${c.hasAny ? (c.pctExamen * 100).toFixed(1) + '%' : ''}
          </td>

          <!-- Tareas (Max 25 -> 20%) -->
          <td class="py-1 px-1.5 text-center">
            <input type="number" step="1" min="0" max="25" data-w-id="${s.id}" data-w-field="tareas" data-w-max="25"
              value="${w.tareas !== null && w.tareas !== undefined ? w.tareas : ''}" placeholder="-"
              class="cream-input w-14 text-center rounded py-1 px-1 text-[11px]" />
          </td>
          <td id="w-pct-tareas-${s.id}" class="py-1 px-1.5 text-center font-semibold text-stone-700 bg-stone-100/70">
            ${c.hasAny ? (c.pctTareas * 100).toFixed(1) + '%' : ''}
          </td>

          <!-- Trabajos Concluidos (Max 30 -> 20%) -->
          <td class="py-1 px-1.5 text-center">
            <input type="number" step="1" min="0" max="30" data-w-id="${s.id}" data-w-field="trabajos" data-w-max="30"
              value="${w.trabajos !== null && w.trabajos !== undefined ? w.trabajos : ''}" placeholder="-"
              class="cream-input w-14 text-center rounded py-1 px-1 text-[11px]" />
          </td>
          <td id="w-pct-trabajos-${s.id}" class="py-1 px-1.5 text-center font-semibold text-stone-700 bg-stone-100/70">
            ${c.hasAny ? (c.pctTrabajos * 100).toFixed(1) + '%' : ''}
          </td>

          <!-- Muestreos (Max 3) + Proyectos (Max 6) -> 10% -->
          <td class="py-1 px-1.5 text-center">
            <input type="number" step="1" min="0" max="3" data-w-id="${s.id}" data-w-field="muestreos" data-w-max="3"
              value="${w.muestreos !== null && w.muestreos !== undefined ? w.muestreos : ''}" placeholder="-"
              class="cream-input w-12 text-center rounded py-1 px-1 text-[11px]" />
          </td>
          <td class="py-1 px-1.5 text-center">
            <input type="number" step="1" min="0" max="6" data-w-id="${s.id}" data-w-field="proyectos" data-w-max="6"
              value="${w.proyectos !== null && w.proyectos !== undefined ? w.proyectos : ''}" placeholder="-"
              class="cream-input w-12 text-center rounded py-1 px-1 text-[11px]" />
          </td>
          <td id="w-pct-muestproy-${s.id}" class="py-1 px-1.5 text-center font-semibold text-stone-700 bg-stone-100/70">
            ${c.hasAny ? (c.pctMuestProy * 100).toFixed(1) + '%' : ''}
          </td>

          <!-- Participación (Max 10 -> 10%) -->
          <td class="py-1 px-1.5 text-center">
            <input type="number" step="1" min="0" max="10" data-w-id="${s.id}" data-w-field="participacion" data-w-max="10"
              value="${w.participacion !== null && w.participacion !== undefined ? w.participacion : ''}" placeholder="-"
              class="cream-input w-12 text-center rounded py-1 px-1 text-[11px]" />
          </td>
          <td id="w-pct-part-${s.id}" class="py-1 px-1.5 text-center font-semibold text-stone-700 bg-stone-100/70">
            ${c.hasAny ? (c.pctParticipacion * 100).toFixed(1) + '%' : ''}
          </td>

          <!-- Disciplina (Max 10 -> 10%) -->
          <td class="py-1 px-1.5 text-center">
            <input type="number" step="1" min="0" max="10" data-w-id="${s.id}" data-w-field="disciplina" data-w-max="10"
              value="${w.disciplina !== null && w.disciplina !== undefined ? w.disciplina : ''}" placeholder="-"
              class="cream-input w-12 text-center rounded py-1 px-1 text-[11px]" />
          </td>
          <td id="w-pct-disc-${s.id}" class="py-1 px-1.5 text-center font-semibold text-stone-700 bg-stone-100/70">
            ${c.hasAny ? (c.pctDisciplina * 100).toFixed(1) + '%' : ''}
          </td>

          <!-- Total % (100%), Calificación (0-10), Estatus -->
          <td id="w-totpct-${s.id}" class="py-1 px-2 text-center font-bold text-stone-900 bg-stone-200/70">
            ${c.hasAny ? (c.totalPct * 100).toFixed(2) + '%' : ''}
          </td>
          <td id="w-calif-${s.id}" class="py-1 px-2 text-center font-extrabold text-xs ${c.hasAny ? (c.calificacion >= 6 ? 'text-emerald-800 bg-emerald-50' : 'text-rose-700 bg-rose-50') : ''}">
            ${c.hasAny ? c.calificacion.toFixed(2) : ''}
          </td>
          <td id="w-status-${s.id}" class="py-1 px-2 text-center">
            ${c.hasAny
              ? (c.estatus === 'APROBADO'
                  ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">APROBADO</span>'
                  : '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">REPROBADO</span>')
              : '<span class="text-stone-400 text-[10px]">Pendiente</span>'}
          </td>
        </tr>
      `;
    }).join('');

    updateWeightedFooterRow();
  }

  // Exact Row 40 ("PROMEDIO DEL GRUPO") from Hoja2 of the Excel
  function updateWeightedFooterRow() {
    const period = state.currentPeriod;
    const activeRows = [];
    state.students.forEach(s => {
      const w = s.weighted[period];
      const c = calcWeightedRow(w);
      if (c.hasAny) {
        activeRows.push({ w, c });
      }
    });

    const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
    const fmtNum = (val, dec = 1) => val !== null ? val.toFixed(dec) : '-';
    const fmtPct = (val) => val !== null ? (val * 100).toFixed(1) + '%' : '-';

    const avgExam = avg(activeRows.map(x => Number(x.w.examen || 0)));
    const avgPctExam = avg(activeRows.map(x => x.c.pctExamen));
    const avgTareas = avg(activeRows.map(x => Number(x.w.tareas || 0)));
    const avgPctTareas = avg(activeRows.map(x => x.c.pctTareas));
    const avgTrab = avg(activeRows.map(x => Number(x.w.trabajos || 0)));
    const avgPctTrab = avg(activeRows.map(x => x.c.pctTrabajos));
    const avgMuest = avg(activeRows.map(x => Number(x.w.muestreos || 0)));
    const avgProy = avg(activeRows.map(x => Number(x.w.proyectos || 0)));
    const avgPctMP = avg(activeRows.map(x => x.c.pctMuestProy));
    const avgPart = avg(activeRows.map(x => Number(x.w.participacion || 0)));
    const avgPctPart = avg(activeRows.map(x => x.c.pctParticipacion));
    const avgDisc = avg(activeRows.map(x => Number(x.w.disciplina || 0)));
    const avgPctDisc = avg(activeRows.map(x => x.c.pctDisciplina));
    const avgTotPct = avg(activeRows.map(x => x.c.totalPct));
    const avgCalif = avg(activeRows.map(x => x.c.calificacion));
    const approvedCnt = activeRows.filter(x => x.c.estatus === 'APROBADO').length;

    const tfoot = document.getElementById('weightedTableFoot');
    if (!tfoot) return;
    tfoot.innerHTML = `
      <tr>
        <td colspan="2" class="py-2.5 px-3 text-left font-extrabold text-amber-300">PROMEDIO DEL GRUPO (${activeRows.length} capturados)</td>
        <td class="py-2.5 px-1.5 text-center">${fmtNum(avgExam)}</td>
        <td class="py-2.5 px-1.5 text-center text-amber-200">${fmtPct(avgPctExam)}</td>
        <td class="py-2.5 px-1.5 text-center">${fmtNum(avgTareas)}</td>
        <td class="py-2.5 px-1.5 text-center text-amber-200">${fmtPct(avgPctTareas)}</td>
        <td class="py-2.5 px-1.5 text-center">${fmtNum(avgTrab)}</td>
        <td class="py-2.5 px-1.5 text-center text-amber-200">${fmtPct(avgPctTrab)}</td>
        <td class="py-2.5 px-1.5 text-center">${fmtNum(avgMuest)}</td>
        <td class="py-2.5 px-1.5 text-center">${fmtNum(avgProy)}</td>
        <td class="py-2.5 px-1.5 text-center text-amber-200">${fmtPct(avgPctMP)}</td>
        <td class="py-2.5 px-1.5 text-center">${fmtNum(avgPart)}</td>
        <td class="py-2.5 px-1.5 text-center text-amber-200">${fmtPct(avgPctPart)}</td>
        <td class="py-2.5 px-1.5 text-center">${fmtNum(avgDisc)}</td>
        <td class="py-2.5 px-1.5 text-center text-amber-200">${fmtPct(avgPctDisc)}</td>
        <td class="py-2.5 px-2 text-center text-emerald-300">${avgTotPct !== null ? (avgTotPct * 100).toFixed(2) + '%' : '-'}</td>
        <td class="py-2.5 px-2 text-center text-sm font-extrabold text-amber-300">${fmtNum(avgCalif, 2)}</td>
        <td class="py-2.5 px-2 text-center text-emerald-300">${approvedCnt} Aprobados</td>
      </tr>
    `;
  }

  // ===================================================================
  // SECTION 5 RENDERER: REPORTES LIVE PREVIEW
  // ===================================================================
  function renderReportsSection() {
    const selectStu = document.getElementById('pdfStudentSelect');
    if (selectStu) {
      const currentVal = selectStu.value;
      selectStu.innerHTML = state.students.map(s => `<option value="${s.id}">${s.no}. ${s.name}</option>`).join('');
      if (currentVal && state.students.some(s => s.id === currentVal)) {
        selectStu.value = currentVal;
      }
    }

    const reportType = document.getElementById('pdfReportTypeSelect').value;
    const indWrapper = document.getElementById('pdfIndividualStudentWrapper');
    if (reportType === 'INDIVIDUAL') {
      indWrapper.classList.remove('hidden');
    } else {
      indWrapper.classList.add('hidden');
    }

    renderReportLivePreview();
  }

  function renderReportLivePreview() {
    const container = document.getElementById('reportLivePreviewContainer');
    if (!container) return;

    const cfg = state.schoolConfig;
    const period = document.getElementById('pdfPeriodSelect').value || state.currentPeriod;
    const reportType = document.getElementById('pdfReportTypeSelect').value;

    if (reportType === 'INDIVIDUAL') {
      const stuId = document.getElementById('pdfStudentSelect').value || state.students[0]?.id;
      const s = state.students.find(x => x.id === stuId) || state.students[0];
      if (!s) return;
      const g = s.grades[period] || {};
      const f = calcFormativeRow(g);
      const w = s.weighted[period] || {};
      const wc = calcWeightedRow(w);

      container.innerHTML = `
        <div class="max-w-3xl mx-auto border border-stone-300 rounded-xl p-5 bg-stone-50/50">
          <div class="text-center border-b border-stone-300 pb-3">
            <p class="font-extrabold text-sm text-stone-900">${cfg.schoolType} "${cfg.schoolName}"</p>
            <p class="text-[11px] text-stone-600">C.C.T. ${cfg.cct} · ZONA ${cfg.zone} · REGIÓN ${cfg.region} · TEL: ${cfg.phone}</p>
            <p class="text-[11px] text-stone-600">${cfg.address}</p>
            <p class="font-bold text-xs text-stone-800 mt-1">BOLETA INDIVIDUAL DE EVALUACIÓN · CICLO ESCOLAR ${cfg.cycle} (${period})</p>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 my-3 bg-white p-3 rounded-lg border border-stone-200">
            <div><span class="text-[10px] text-stone-500 block">No. Lista</span><strong>#${s.no}</strong></div>
            <div class="sm:col-span-2"><span class="text-[10px] text-stone-500 block">Alumno(a)</span><strong>${s.name}</strong></div>
            <div><span class="text-[10px] text-stone-500 block">Grado y Grupo</span><strong>${s.group} · Profra. ${cfg.teacher}</strong></div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 class="font-bold text-xs uppercase text-stone-700 mb-1.5">1. Calificaciones por Campo Formativo</h4>
              <table class="w-full border border-stone-300 text-xs">
                <tr class="border-b"><td class="p-1.5">Lenguajes</td><td class="p-1.5 text-right font-bold">${g.lenguajes ?? '-'}</td></tr>
                <tr class="border-b"><td class="p-1.5">Saberes y Pensamiento Científico</td><td class="p-1.5 text-right font-bold">${g.saberes ?? '-'}</td></tr>
                <tr class="border-b"><td class="p-1.5">Ética, Naturaleza y Sociedad</td><td class="p-1.5 text-right font-bold">${g.etica ?? '-'}</td></tr>
                <tr class="border-b"><td class="p-1.5">De lo Humano y lo Comunitario</td><td class="p-1.5 text-right font-bold">${g.humano ?? '-'}</td></tr>
                <tr class="bg-stone-100 font-bold"><td class="p-1.5">Suma / Promedio Campos</td><td class="p-1.5 text-right">${f.suma.toFixed(1)} / ${f.prom.toFixed(2)}</td></tr>
              </table>
            </div>
            <div>
              <h4 class="font-bold text-xs uppercase text-stone-700 mb-1.5">2. Desglose de Criterios Ponderados (100%)</h4>
              <table class="w-full border border-stone-300 text-xs">
                <tr class="border-b"><td class="p-1.5">Examen (Máx 20 · 30%)</td><td class="p-1.5 text-right">${w.examen ?? '-'} aciertos (${wc.hasAny ? (wc.pctExamen * 100).toFixed(1) + '%' : '-'})</td></tr>
                <tr class="border-b"><td class="p-1.5">Tareas (Máx 25 · 20%)</td><td class="p-1.5 text-right">${w.tareas ?? '-'} (${wc.hasAny ? (wc.pctTareas * 100).toFixed(1) + '%' : '-'})</td></tr>
                <tr class="border-b"><td class="p-1.5">Trabajos Concluidos (Máx 30 · 20%)</td><td class="p-1.5 text-right">${w.trabajos ?? '-'} (${wc.hasAny ? (wc.pctTrabajos * 100).toFixed(1) + '%' : '-'})</td></tr>
                <tr class="border-b"><td class="p-1.5">Muestreos (3) y Proyectos (6) (10%)</td><td class="p-1.5 text-right">${(w.muestreos ?? 0) + (w.proyectos ?? 0)}/9 (${wc.hasAny ? (wc.pctMuestProy * 100).toFixed(1) + '%' : '-'})</td></tr>
                <tr class="border-b"><td class="p-1.5">Participación (10%) y Disciplina (10%)</td><td class="p-1.5 text-right">${w.participacion ?? '-'}/10 · ${w.disciplina ?? '-'}/10</td></tr>
                <tr class="bg-emerald-50 font-extrabold"><td class="p-1.5">Calificación Final Ponderada</td><td class="p-1.5 text-right">${wc.hasAny ? wc.calificacion.toFixed(2) + ' (' + wc.estatus + ')' : 'Pendiente'}</td></tr>
              </table>
            </div>
          </div>
        </div>
      `;
      return;
    }

    // Group preview
    const rowsHtml = state.students.slice(0, 10).map(s => {
      const g = s.grades[period] || {};
      const f = calcFormativeRow(g);
      const wc = calcWeightedRow(s.weighted[period]);
      return `
        <tr class="border-b border-stone-200">
          <td class="p-1.5 text-center font-bold">${s.no}</td>
          <td class="p-1.5 font-medium">${s.name}</td>
          <td class="p-1.5 text-center">${g.lenguajes ?? '-'}</td>
          <td class="p-1.5 text-center">${g.saberes ?? '-'}</td>
          <td class="p-1.5 text-center">${g.etica ?? '-'}</td>
          <td class="p-1.5 text-center">${g.humano ?? '-'}</td>
          <td class="p-1.5 text-center font-bold">${f.suma.toFixed(1)}</td>
          <td class="p-1.5 text-center font-bold">${f.prom.toFixed(2)}</td>
          <td class="p-1.5 text-center font-bold text-emerald-800">${wc.hasAny ? wc.calificacion.toFixed(2) : '-'}</td>
        </tr>
      `;
    }).join('');

    container.innerHTML = `
      <div>
        <div class="text-center pb-3 mb-3 border-b border-stone-300">
          <p class="font-extrabold text-sm">${cfg.schoolType} · ${cfg.schoolName}</p>
          <p class="text-[11px] text-stone-600">C.C.T. ${cfg.cct} · ZONA ${cfg.zone} · REGIÓN ${cfg.region} · TEL: ${cfg.phone}</p>
          <p class="text-xs font-bold mt-1">CONCENTRADO GRUPAL DE CALIFICACIONES (${cfg.group}) · MAESTRA: ${cfg.teacher} · CICLO ${cfg.cycle}</p>
        </div>
        <table class="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr class="bg-stone-900 text-white">
              <th class="p-1.5 text-center">No.</th>
              <th class="p-1.5">Nombre del Alumno</th>
              <th class="p-1.5 text-center">Lenguajes</th>
              <th class="p-1.5 text-center">Saberes y P.C.</th>
              <th class="p-1.5 text-center">Ética, Nat.</th>
              <th class="p-1.5 text-center">Humano y Com.</th>
              <th class="p-1.5 text-center">SUMA</th>
              <th class="p-1.5 text-center">PROM</th>
              <th class="p-1.5 text-center">Control 100%</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <p class="text-[11px] text-stone-500 mt-2 text-center">Mostrando primeros 10 de ${state.students.length} alumnos en la vista rápida. El documento descargado incluye los ${state.students.length} registros completos.</p>
      </div>
    `;
  }

  // ===================================================================
  // CONVERSION TABLES MODAL RENDERER (HOJA 3 OF EXCEL)
  // ===================================================================
  function renderConversionTablesModal() {
    const container = document.getElementById('conversionTablesContainer');
    if (!container) return;

    const buildRubricTable = (title, maxVal, weightPct, unitLabel) => {
      const rows = [];
      for (let v = maxVal; v >= 0; v--) {
        const calif = ((v / maxVal) * 10).toFixed(2);
        const pct = ((v / maxVal) * weightPct).toFixed(1) + '%';
        rows.push(`
          <tr class="border-b border-stone-200 hover:bg-amber-50">
            <td class="py-1 px-2 text-center font-bold">${v}</td>
            <td class="py-1 px-2 text-center">${calif}</td>
            <td class="py-1 px-2 text-center font-semibold text-emerald-800">${pct}</td>
          </tr>
        `);
      }
      return `
        <div class="bg-white rounded-2xl border border-stone-300 overflow-hidden shadow-sm">
          <div class="bg-stone-900 text-amber-200 px-3 py-2 font-bold text-center text-[11px]">${title}</div>
          <div class="max-h-96 overflow-y-auto">
            <table class="w-full border-collapse text-[11px]">
              <thead class="bg-stone-100 text-stone-700 sticky top-0">
                <tr>
                  <th class="py-1.5 px-2 text-center">${unitLabel}</th>
                  <th class="py-1.5 px-2 text-center">Calif. (0-10)</th>
                  <th class="py-1.5 px-2 text-center">% (${weightPct}%)</th>
                </tr>
              </thead>
              <tbody>${rows.join('')}</tbody>
            </table>
          </div>
        </div>
      `;
    };

    container.innerHTML = [
      buildRubricTable('EXAMEN (30% · 20 Aciertos)', 20, 30, 'Aciertos'),
      buildRubricTable('TAREAS (20% · 25 Tareas)', 25, 20, 'Tareas'),
      buildRubricTable('TRABAJOS (20% · 30 Trab.)', 30, 20, 'Trabajos'),
      buildRubricTable('MUEST. (3) + PROY. (6) (10%)', 9, 10, 'Entregas'),
      buildRubricTable('PARTICIP. / DISCIPLINA (10%)', 10, 10, 'Puntos')
    ].join('');
  }

  // ===================================================================
  // INDIVIDUAL STUDENT MODAL & BITACORA RENDERER
  // ===================================================================
  let activeStudentModalTab = 'grades';

  function switchStudentModalTab(tabName) {
    activeStudentModalTab = tabName;
    const btnGrades = document.getElementById('tabBtnStudentGrades');
    const btnInc = document.getElementById('tabBtnStudentIncidents');
    const contentGrades = document.getElementById('tabContentStudentGrades');
    const contentInc = document.getElementById('tabContentStudentIncidents');

    if (!btnGrades || !btnInc || !contentGrades || !contentInc) return;

    if (tabName === 'incidents') {
      btnGrades.className = 'px-4 py-1.5 rounded-full text-xs font-bold bg-stone-200 hover:bg-stone-300 text-stone-800 transition cursor-pointer';
      btnInc.className = 'px-4 py-1.5 rounded-full text-xs font-bold bg-stone-900 text-white transition cursor-pointer flex items-center gap-1.5';
      contentGrades.classList.add('hidden');
      contentInc.classList.remove('hidden');
    } else {
      btnGrades.className = 'px-4 py-1.5 rounded-full text-xs font-bold bg-stone-900 text-white transition cursor-pointer';
      btnInc.className = 'px-4 py-1.5 rounded-full text-xs font-bold bg-stone-200 hover:bg-stone-300 text-stone-800 transition cursor-pointer flex items-center gap-1.5';
      contentGrades.classList.remove('hidden');
      contentInc.classList.add('hidden');
    }
  }

  function renderStudentIncidentsTimeline(s) {
    const listEl = document.getElementById('incidentsTimelineList');
    const countSummary = document.getElementById('incidentCountSummary');
    const badgeCount = document.getElementById('modalIncidentBadgeCount');
    if (!listEl) return;

    const incidents = s.incidents || [];
    if (badgeCount) badgeCount.textContent = incidents.length;
    if (countSummary) {
      countSummary.textContent = incidents.length === 1 ? '1 reporte registrado' : `${incidents.length} reportes registrados`;
    }

    if (incidents.length === 0) {
      listEl.innerHTML = `
        <div class="text-center py-8 px-4 bg-white rounded-2xl border border-dashed border-stone-300 text-stone-500">
          <div class="text-2xl mb-1">📋</div>
          <p class="font-bold text-stone-700">Sin reportes registrados</p>
          <p class="text-[11px] text-stone-500 mt-0.5">Este alumno no cuenta con incidencias registradas en la bitácora aún. Puedes agregar una arriba.</p>
        </div>
      `;
      return;
    }

    const typeConfig = {
      tarea: { icon: '📝', label: 'Tarea No Entregada / Incompleta', badge: 'bg-amber-100 text-amber-900 border-amber-300' },
      conducta: { icon: '⚠️', label: 'Indisciplina / Conducta', badge: 'bg-rose-100 text-rose-900 border-rose-300' },
      asistencia: { icon: '⏰', label: 'Retardo / Inasistencia', badge: 'bg-blue-100 text-blue-900 border-blue-300' },
      felicitacion: { icon: '⭐', label: 'Reconocimiento / Mérito', badge: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
      citatorio: { icon: '📞', label: 'Citatorio a Padre de Familia', badge: 'bg-indigo-100 text-indigo-900 border-indigo-300' },
      observacion: { icon: '📌', label: 'Observación General', badge: 'bg-stone-200 text-stone-800 border-stone-300' }
    };

    listEl.innerHTML = incidents.map(inc => {
      const cfg = typeConfig[inc.tipo] || typeConfig.observacion;
      const dateFormatted = inc.fecha_hora ? inc.fecha_hora.replace('T', ' ') : 'Fecha no especificada';

      return `
        <div class="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm hover:border-amber-300 transition text-xs space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${cfg.badge} flex items-center gap-1">
                <span>${cfg.icon}</span>
                <span>${cfg.label}</span>
              </span>
              ${inc.materia_momento ? `<span class="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 text-[10px] font-semibold border border-stone-200">${inc.materia_momento}</span>` : ''}
            </div>
            <div class="flex items-center gap-2 text-stone-500 text-[11px]">
              <span class="font-mono font-semibold">${dateFormatted} hrs</span>
              <button type="button" data-delete-incident="${inc.id_incidencia}" title="Eliminar reporte de bitácora" class="text-rose-600 hover:text-rose-800 font-bold p-1 hover:bg-rose-50 rounded-lg transition cursor-pointer">
                🗑️
              </button>
            </div>
          </div>

          <div class="text-stone-800 leading-relaxed font-normal text-xs whitespace-pre-line">
            ${inc.descripcion}
          </div>

          ${inc.compromiso_acuerdo ? `
            <div class="bg-amber-50/70 border-l-2 border-amber-500 rounded-r-xl p-2.5 text-[11px] text-amber-950 font-medium">
              <span class="font-bold">Compromiso / Acuerdo:</span> ${inc.compromiso_acuerdo}
            </div>
          ` : ''}

          <div class="text-[10px] text-stone-400 flex items-center justify-between pt-1">
            <span>Registrado por: <strong>${inc.registrado_por || 'Profra. Claudia Chavarría'}</strong></span>
          </div>
        </div>
      `;
    }).join('');
  }

  function exportStudentBitacoraPdf(s) {
    if (typeof jspdf === 'undefined' && typeof window.jspdf === 'undefined') {
      showToast('Librería PDF no disponible en este momento');
      return;
    }
    const { jsPDF } = window.jspdf || jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
    const cfg = state.schoolConfig;

    // Header
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(cfg.schoolType || 'ESCUELA PRIMARIA FEDERAL', 105, 15, { align: 'center' });
    doc.setFontSize(13);
    doc.text(cfg.schoolName || 'SALVADOR ZUBIRAN ANCHONDO T. M.', 105, 21, { align: 'center' });
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`C.C.T. ${cfg.cct}  ·  ZONA: ${cfg.zone}  ·  REGIÓN: ${cfg.region}  ·  TEL: ${cfg.phone}`, 105, 26, { align: 'center' });

    doc.setDrawColor(44, 37, 32);
    doc.setLineWidth(0.5);
    doc.line(14, 29, 202, 29);

    // Title
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('BITÁCORA DE SEGUIMIENTO, CONDUCTA E INCIDENCIAS ESCOLARES', 105, 36, { align: 'center' });

    // Student Meta Card
    doc.setFillColor(248, 246, 243);
    doc.roundedRect(14, 40, 188, 20, 2, 2, 'F');
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`Alumno: ${s.no}. ${s.name}`, 18, 47);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Grado y Grupo: ${s.group}   |   Ciclo Escolar: ${cfg.cycle}   |   Género: ${s.gender === 'M' ? 'Mujer' : 'Hombre'}`, 18, 54);
    doc.text(`Docente: ${cfg.teacher}`, 140, 54);

    const incidents = s.incidents || [];
    const tableData = incidents.map(inc => {
      const typeLabels = {
        tarea: 'Tarea No Entregada',
        conducta: 'Indisciplina / Conducta',
        asistencia: 'Retardo / Falta',
        felicitacion: 'Reconocimiento',
        citatorio: 'Citatorio Padres',
        observacion: 'Observación'
      };
      const tipo = typeLabels[inc.tipo] || inc.tipo;
      const momento = inc.materia_momento ? ` (${inc.materia_momento})` : '';
      let desc = inc.descripcion || '';
      if (inc.compromiso_acuerdo) {
        desc += `
[Acuerdo: ${inc.compromiso_acuerdo}]`;
      }
      return [inc.fecha_hora || '', tipo + momento, desc];
    });

    if (tableData.length === 0) {
      tableData.push(['-', 'Sin reportes', 'El alumno no presenta reportes de incidencias o conducta registrados a la fecha.']);
    }

    doc.autoTable({
      startY: 65,
      head: [['Fecha y Hora', 'Tipo de Incidencia', 'Descripción de lo ocurrido y Acuerdos']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [44, 37, 32], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
      styles: { fontSize: 8.5, cellPadding: 3.5, overflow: 'linebreak' },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 45, fontStyle: 'bold' },
        2: { cellWidth: 108 }
      }
    });

    const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 30 : 200;
    const signY = Math.min(finalY, 240);

    // Signatures
    doc.setLineWidth(0.4);
    doc.line(25, signY, 90, signY);
    doc.line(125, signY, 190, signY);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text(cfg.teacher || 'Docente Titular', 57.5, signY + 5, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.text('Docente Frente a Grupo', 57.5, signY + 9, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.text('Padre, Madre o Tutor', 157.5, signY + 5, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.text('Firma de Enterado', 157.5, signY + 9, { align: 'center' });

    doc.save(`Bitacora_Incidencias_${s.no}_${s.name.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 20)}.pdf`);
    showToast('Bitácora PDF descargada correctamente');
  }

  function openStudentDetailModal(studentId, initialTab = 'grades') {
    const s = state.students.find(x => x.id === studentId);
    if (!s) return;
    activeStudentModalId = s.id;
    if (!s.incidents) s.incidents = [];

    const period = state.currentPeriod;
    const g = s.grades[period] || {};
    const f = calcFormativeRow(g);
    const w = s.weighted[period] || {};
    const wc = calcWeightedRow(w);

    document.getElementById('modalStudentNoBadge').textContent = `Lista #${s.no} · ${s.gender === 'M' ? 'Mujer' : 'Hombre'}`;
    document.getElementById('modalStudentName').textContent = s.name;
    document.getElementById('modalStudentMeta').textContent = `Grado y Grupo: ${s.group} · Ciclo Escolar ${state.schoolConfig.cycle} · Periodo: ${period}`;

    // Fill current local datetime in input (YYYY-MM-DDTHH:MM)
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(now - offset)).toISOString().slice(0, 16);
    const dtInput = document.getElementById('incDateTimeInput');
    if (dtInput) dtInput.value = localISOTime;

    // Render grades tab
    const body = document.getElementById('modalStudentBodyContent');
    body.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div class="bg-white rounded-2xl p-4 border border-stone-200">
          <h4 class="font-bold text-stone-900 uppercase text-[11px] mb-2">Campos Formativos (Hoja EXAMENES)</h4>
          <div class="space-y-1.5">
            <div class="flex justify-between"><span>Lenguajes:</span><strong>${g.lenguajes ?? 'Sin capturar'}</strong></div>
            <div class="flex justify-between"><span>Saberes y Pensamiento Científico:</span><strong>${g.saberes ?? 'Sin capturar'}</strong></div>
            <div class="flex justify-between"><span>Ética, Naturaleza y Sociedad:</span><strong>${g.etica ?? 'Sin capturar'}</strong></div>
            <div class="flex justify-between"><span>De lo Humano y lo Comunitario:</span><strong>${g.humano ?? 'Sin capturar'}</strong></div>
            <div class="pt-2 border-t flex justify-between font-bold text-stone-900">
              <span>Suma Total / Promedio:</span>
              <span>${f.suma.toFixed(1)} pts · Prom: ${f.prom.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-4 border border-stone-200">
          <h4 class="font-bold text-stone-900 uppercase text-[11px] mb-2">Control de Evaluación Ponderada (100%)</h4>
          <div class="space-y-1.5">
            <div class="flex justify-between"><span>Examen (Máx 20 · 30%):</span><strong>${w.examen ?? '-'} aciertos (${wc.hasAny ? (wc.pctExamen * 100).toFixed(1) + '%' : '-'})</strong></div>
            <div class="flex justify-between"><span>Tareas (Máx 25 · 20%):</span><strong>${w.tareas ?? '-'} (${wc.hasAny ? (wc.pctTareas * 100).toFixed(1) + '%' : '-'})</strong></div>
            <div class="flex justify-between"><span>Trabajos Concluidos (Máx 30 · 20%):</span><strong>${w.trabajos ?? '-'} (${wc.hasAny ? (wc.pctTrabajos * 100).toFixed(1) + '%' : '-'})</strong></div>
            <div class="flex justify-between"><span>Muestreos (3) y Proyectos (6) (10%):</span><strong>M:${w.muestreos ?? '-'} P:${w.proyectos ?? '-'} (${wc.hasAny ? (wc.pctMuestProy * 100).toFixed(1) + '%' : '-'})</strong></div>
            <div class="flex justify-between"><span>Participación (10%) y Disciplina (10%):</span><strong>${w.participacion ?? '-'}/10 · ${w.disciplina ?? '-'}/10</strong></div>
            <div class="pt-2 border-t flex justify-between font-extrabold ${wc.hasAny && wc.calificacion >= 6 ? 'text-emerald-800' : 'text-rose-700'}">
              <span>Calificación Final (0-10):</span>
              <span>${wc.hasAny ? wc.calificacion.toFixed(2) + ' (' + wc.estatus + ')' : 'Pendiente de captura'}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // Render Incidents Tab
    renderStudentIncidentsTimeline(s);

    // Switch Tab
    switchStudentModalTab(initialTab === 'bitacora' ? 'incidents' : 'grades');

    document.getElementById('studentDetailModal').classList.remove('hidden');
  }

  // ===================================================================
  // EXCEL (.XLSX) GENERATOR (Exact structure & formulas of 6° A 2026Gm.xlsx)
  // ===================================================================
  function exportFullExcelWorkbook() {
    if (typeof XLSX === 'undefined') {
      showToast('Librería Excel no disponible en este momento.');
      return;
    }

    const cfg = state.schoolConfig;
    const period = state.currentPeriod;
    const wb = XLSX.utils.book_new();

    // Helper to build Sheet 1 ("EXAMENES") and Sheet 4 ("sistema2") matching exact rows 1..49 of original file
    const buildExamenesSheet = () => {
      const aoa = [];
      aoa.push([]); // Row 1 empty
      aoa.push([null, cfg.schoolType]); // Row 2
      aoa.push([null, cfg.schoolName]); // Row 3
      aoa.push([null, `C.C.T.  ${cfg.cct}        ZONA ${cfg.zone}    REGIÓN ${cfg.region}            TEL:${cfg.phone}`]); // Row 4
      aoa.push([null, `DIRECCIÓN: ${cfg.address}`]); // Row 5
      aoa.push([null, 'RESULTADOS DE EXAMENES']); // Row 6
      aoa.push(['                                                          ', `CICLO ESCOLAR ${cfg.cycle}                                          ${period}`]); // Row 7
      aoa.push([null, 'Nombre del Maestro:', cfg.teacher]); // Row 8
      aoa.push([]); // Row 9 empty
      aoa.push(['No.', 'NOMBRE DEL ALUMNO', 'LENGUAJES', 'SABERES Y PENSAMIENTO CIENTIFICO', 'ETICA, NATURALEZA Y SOCIEDAD', ' HUMANO Y LO COMUNITARIO', 'SUMA', 'PROM']); // Row 10

      state.students.forEach((s, idx) => {
        const rNum = 11 + idx;
        const g = s.grades[period] || {};
        const f = calcFormativeRow(g);
        aoa.push([
          s.no,
          s.name,
          g.lenguajes !== null && g.lenguajes !== undefined ? Number(g.lenguajes) : null,
          g.saberes !== null && g.saberes !== undefined ? Number(g.saberes) : null,
          g.etica !== null && g.etica !== undefined ? Number(g.etica) : null,
          g.humano !== null && g.humano !== undefined ? Number(g.humano) : null,
          { t: 'n', v: f.suma, f: `SUM(C${rNum}:F${rNum})` },
          { t: 'n', v: f.prom, f: `AVERAGE(G${rNum}/4)` }
        ]);
      });

      const lastStudentRow = 10 + state.students.length;
      aoa.push([]); // Row 46
      aoa.push([]); // Row 47
      const stats = computeGroupStats();
      const sumRowIdx = lastStudentRow + 3;
      aoa.push([
        null,
        'HOMBRES                     MUJERES               TOTAL',
        null, null, null, null,
        { t: 'n', v: stats.totalSumaAll, f: `SUM(G11:G${lastStudentRow})` },
        { t: 'n', v: stats.totalStudents ? stats.totalSumaAll / stats.totalStudents : 0, f: `AVERAGE(G${sumRowIdx}/${state.students.length})` }
      ]);
      aoa.push([
        null,
        `         ${stats.menCount}                                  ${stats.womenCount}                           ${stats.totalStudents}`
      ]);

      const ws = XLSX.utils.aoa_to_sheet(aoa);
      ws['!cols'] = [
        { wch: 6 }, { wch: 40 }, { wch: 14 }, { wch: 32 },
        { wch: 30 }, { wch: 28 }, { wch: 12 }, { wch: 12 }
      ];
      return ws;
    };

    // Build Sheet 2 ("Hoja2" - CONTROL DE EVALUACIÓN Y PONDERACIONES 100%)
    const buildHoja2Sheet = () => {
      const aoa = [];
      aoa.push(['CONTROL DE EVALUACIÓN Y PONDERACIONES (100%)']);
      aoa.push(['Instrucciones: Capture únicamente las celdas en color crema (Aciertos / Entregas / Puntos). Los porcentajes y la calificación final se calculan automáticamente.']);
      aoa.push(['DATOS DEL ALUMNO', null, 'EXAMEN (30%)', null, 'TAREAS (20%)', null, 'TRABAJOS CONCLUIDOS (20%)', null, 'MUESTREOS Y PROYECTOS (10%)', null, null, 'PARTICIPACIÓN (10%)', null, 'DISCIPLINA (10%)', null, 'RESULTADO FINAL']);
      aoa.push([
        'No.', 'Nombre del Alumno',
        'Aciertos\n(Máx 20)', '% Examen\n(30%)',
        'Tareas\n(Máx 25)', '% Tareas\n(20%)',
        'Trabajos\n(Máx 30)', '% Trabajos\n(20%)',
        'Muestreos\n(Máx 3)', 'Proyectos\n(Máx 6)', '% Muest. y Proy.\n(10%)',
        'Puntos\n(Máx 10)', '% Particip.\n(10%)',
        'Puntos\n(Máx 10)', '% Disciplina\n(10%)',
        'Total %\n(100%)', 'Calificación\n(0 - 10)', 'Estatus'
      ]);

      state.students.forEach((s, idx) => {
        const r = 5 + idx;
        const w = s.weighted[period] || {};
        const c = calcWeightedRow(w);
        const countCheck = `COUNTA(C${r},E${r},G${r},I${r},J${r},L${r},N${r})=0`;

        aoa.push([
          s.no,
          s.name,
          w.examen !== null && w.examen !== undefined ? Number(w.examen) : null,
          c.hasAny ? { t: 'n', v: c.pctExamen, f: `IF(${countCheck}, "", (C${r}/20)*0.3)` } : { t: 's', v: '', f: `IF(${countCheck}, "", (C${r}/20)*0.3)` },
          w.tareas !== null && w.tareas !== undefined ? Number(w.tareas) : null,
          c.hasAny ? { t: 'n', v: c.pctTareas, f: `IF(${countCheck}, "", (E${r}/25)*0.2)` } : { t: 's', v: '', f: `IF(${countCheck}, "", (E${r}/25)*0.2)` },
          w.trabajos !== null && w.trabajos !== undefined ? Number(w.trabajos) : null,
          c.hasAny ? { t: 'n', v: c.pctTrabajos, f: `IF(${countCheck}, "", (G${r}/30)*0.2)` } : { t: 's', v: '', f: `IF(${countCheck}, "", (G${r}/30)*0.2)` },
          w.muestreos !== null && w.muestreos !== undefined ? Number(w.muestreos) : null,
          w.proyectos !== null && w.proyectos !== undefined ? Number(w.proyectos) : null,
          c.hasAny ? { t: 'n', v: c.pctMuestProy, f: `IF(${countCheck}, "", ((I${r}+J${r})/9)*0.1)` } : { t: 's', v: '', f: `IF(${countCheck}, "", ((I${r}+J${r})/9)*0.1)` },
          w.participacion !== null && w.participacion !== undefined ? Number(w.participacion) : null,
          c.hasAny ? { t: 'n', v: c.pctParticipacion, f: `IF(${countCheck}, "", (L${r}/10)*0.1)` } : { t: 's', v: '', f: `IF(${countCheck}, "", (L${r}/10)*0.1)` },
          w.disciplina !== null && w.disciplina !== undefined ? Number(w.disciplina) : null,
          c.hasAny ? { t: 'n', v: c.pctDisciplina, f: `IF(${countCheck}, "", (N${r}/10)*0.1)` } : { t: 's', v: '', f: `IF(${countCheck}, "", (N${r}/10)*0.1)` },
          c.hasAny ? { t: 'n', v: c.totalPct, f: `IF(${countCheck}, "", SUM(D${r},F${r},H${r},K${r},M${r},O${r}))` } : { t: 's', v: '', f: `IF(${countCheck}, "", SUM(D${r},F${r},H${r},K${r},M${r},O${r}))` },
          c.hasAny ? { t: 'n', v: c.calificacion, f: `IF(P${r}="", "", P${r}*10)` } : { t: 's', v: '', f: `IF(P${r}="", "", P${r}*10)` },
          c.hasAny ? { t: 's', v: c.estatus, f: `IF(Q${r}="", "", IF(Q${r}>=6, "APROBADO", "REPROBADO"))` } : { t: 's', v: '', f: `IF(Q${r}="", "", IF(Q${r}>=6, "APROBADO", "REPROBADO"))` }
        ]);
      });

      const lastR = 4 + state.students.length;
      const cols = ['C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q'];
      const avgRow = ['PROMEDIO DEL GRUPO', null];
      cols.forEach(col => {
        avgRow.push({ t: 'n', f: `IFERROR(AVERAGE(${col}5:${col}${lastR}), "")` });
      });
      avgRow.push({ t: 's', f: `IFERROR(COUNTIF(R5:R${lastR}, "APROBADO") & " Aprobados", "")` });
      aoa.push(avgRow);

      const ws = XLSX.utils.aoa_to_sheet(aoa);
      ws['!cols'] = [
        { wch: 5 }, { wch: 38 }, { wch: 11 }, { wch: 11 }, { wch: 11 }, { wch: 11 },
        { wch: 11 }, { wch: 11 }, { wch: 11 }, { wch: 11 }, { wch: 13 }, { wch: 11 },
        { wch: 11 }, { wch: 11 }, { wch: 11 }, { wch: 12 }, { wch: 13 }, { wch: 14 }
      ];
      return ws;
    };

    // Build Sheet 3 ("Hoja3" - TABLAS DE CONVERSIÓN RÁPIDA POR RUBRO DE EVALUACIÓN)
    const buildHoja3Sheet = () => {
      const aoa = [];
      aoa.push(['TABLAS DE CONVERSIÓN RÁPIDA POR RUBRO DE EVALUACIÓN']);
      aoa.push([]);
      aoa.push([
        'EXAMEN (30% - 20 Aciertos)', null, null, null,
        'TAREAS (20% - 25 Tareas)', null, null, null,
        'TRABAJOS CONCLUIDOS (20% - 30 Trab.)', null, null, null,
        'MUESTREOS (3) + PROYECTOS (6) (10%)', null, null, null,
        'PARTICIPACIÓN / DISCIPLINA (10% c/u)'
      ]);
      aoa.push([
        'Aciertos', 'Calif. (0-10)', 'Porcentaje (30%)', null,
        'Tareas', 'Calif. (0-10)', 'Porcentaje (20%)', null,
        'Trabajos', 'Calif. (0-10)', 'Porcentaje (20%)', null,
        'Entregas (de 9)', 'Calif. (0-10)', 'Porcentaje (10%)', null,
        'Puntos (0-10)', 'Calif. (0-10)', 'Porcentaje (10%)'
      ]);

      for (let i = 0; i <= 30; i++) {
        const vExam = 20 - i >= 0 ? 20 - i : null;
        const vTar = 25 - i >= 0 ? 25 - i : null;
        const vTrab = 30 - i >= 0 ? 30 - i : null;
        const vMP = 9 - i >= 0 ? 9 - i : null;
        const vPD = 10 - i >= 0 ? 10 - i : null;

        aoa.push([
          vExam, vExam !== null ? (vExam / 20) * 10 : null, vExam !== null ? (vExam / 20) * 0.3 : null, null,
          vTar, vTar !== null ? (vTar / 25) * 10 : null, vTar !== null ? (vTar / 25) * 0.2 : null, null,
          vTrab, vTrab !== null ? (vTrab / 30) * 10 : null, vTrab !== null ? (vTrab / 30) * 0.2 : null, null,
          vMP, vMP !== null ? (vMP / 9) * 10 : null, vMP !== null ? (vMP / 9) * 0.1 : null, null,
          vPD, vPD !== null ? (vPD / 10) * 10 : null, vPD !== null ? (vPD / 10) * 0.1 : null
        ]);
      }
      return XLSX.utils.aoa_to_sheet(aoa);
    };

    XLSX.utils.book_append_sheet(wb, buildExamenesSheet(), 'EXAMENES');
    XLSX.utils.book_append_sheet(wb, buildHoja2Sheet(), 'Hoja2');
    XLSX.utils.book_append_sheet(wb, buildHoja3Sheet(), 'Hoja3');
    XLSX.utils.book_append_sheet(wb, buildExamenesSheet(), 'sistema2');

    const filename = `6°_A_2026Gm_${period}.xlsx`;
    XLSX.writeFile(wb, filename);
    showToast(`Archivo Excel "${filename}" generado y descargado`);
  }

  // ===================================================================
  // PDF GENERATOR (Group Landscape & Individual Portrait via jsPDF)
  // ===================================================================
  function generatePdfReport(overrideType = null, overrideStudentId = null) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      showToast('Librería PDF no disponible en este momento.');
      return;
    }

    const { jsPDF } = window.jspdf;
    const cfg = state.schoolConfig;
    const period = document.getElementById('pdfPeriodSelect')?.value || state.currentPeriod;
    const reportType = overrideType || document.getElementById('pdfReportTypeSelect')?.value || 'GROUP_BOTH';

    if (reportType === 'INDIVIDUAL') {
      const stuId = overrideStudentId || document.getElementById('pdfStudentSelect')?.value || state.students[0]?.id;
      const s = state.students.find(x => x.id === stuId) || state.students[0];
      if (!s) return;

      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
      const g = s.grades[period] || {};
      const f = calcFormativeRow(g);
      const w = s.weighted[period] || {};
      const wc = calcWeightedRow(w);

      // Institutional Header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text(cfg.schoolType, 108, 16, { align: 'center' });
      doc.setFontSize(12);
      doc.text(cfg.schoolName, 108, 22, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`C.C.T. ${cfg.cct}   |   ZONA ${cfg.zone}   |   REGIÓN ${cfg.region}   |   TEL: ${cfg.phone}`, 108, 28, { align: 'center' });
      doc.text(`DIRECCIÓN: ${cfg.address}`, 108, 33, { align: 'center' });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(`REPORTE INDIVIDUAL DE EVALUACIÓN · CICLO ESCOLAR ${cfg.cycle} (${period})`, 108, 42, { align: 'center' });

      // Student Metadata Box
      doc.autoTable({
        startY: 47,
        theme: 'grid',
        styles: { fontSize: 9, cellPadding: 2.5 },
        headStyles: { fillColor: [44, 37, 32], textColor: 255 },
        head: [['No. Lista', 'Nombre del Alumno(a)', 'Grado y Grupo', 'Docente Titular']],
        body: [[String(s.no), s.name, s.group, cfg.teacher]]
      });

      // Table 1: Campos Formativos
      doc.setFontSize(10);
      doc.text('1. Calificaciones por Campo Formativo (Escala 0 a 10)', 14, doc.lastAutoTable.finalY + 9);
      doc.autoTable({
        startY: doc.lastAutoTable.finalY + 12,
        theme: 'striped',
        styles: { fontSize: 9, cellPadding: 2.5 },
        headStyles: { fillColor: [23, 138, 104], textColor: 255 },
        head: [['Campo Formativo', 'Calificación Obtenida']],
        body: [
          ['Lenguajes', g.lenguajes !== null && g.lenguajes !== undefined ? String(g.lenguajes) : 'Pendiente'],
          ['Saberes y Pensamiento Científico', g.saberes !== null && g.saberes !== undefined ? String(g.saberes) : 'Pendiente'],
          ['Ética, Naturaleza y Sociedad', g.etica !== null && g.etica !== undefined ? String(g.etica) : 'Pendiente'],
          ['De lo Humano y lo Comunitario', g.humano !== null && g.humano !== undefined ? String(g.humano) : 'Pendiente'],
          ['SUMA DE CAMPOS FORMATIVOS', f.suma.toFixed(1)],
          ['PROMEDIO DE CAMPOS FORMATIVOS', f.prom.toFixed(2)]
        ]
      });

      // Table 2: Desglose de Criterios de Evaluación Ponderada (100%)
      doc.setFontSize(10);
      doc.text('2. Desglose del Sistema de Evaluación Ponderada (100%)', 14, doc.lastAutoTable.finalY + 9);
      doc.autoTable({
        startY: doc.lastAutoTable.finalY + 12,
        theme: 'grid',
        styles: { fontSize: 9, cellPadding: 2.5 },
        headStyles: { fillColor: [44, 37, 32], textColor: 255 },
        head: [['Criterio de Evaluación', 'Valor Máximo', 'Ponderación', 'Valor Capturado', 'Aportación (%)']],
        body: [
          ['Examen', '20 aciertos', '30%', w.examen ?? '-', wc.hasAny ? (wc.pctExamen * 100).toFixed(2) + '%' : '-'],
          ['Tareas', '25 tareas', '20%', w.tareas ?? '-', wc.hasAny ? (wc.pctTareas * 100).toFixed(2) + '%' : '-'],
          ['Trabajos concluidos', '30 trabajos', '20%', w.trabajos ?? '-', wc.hasAny ? (wc.pctTrabajos * 100).toFixed(2) + '%' : '-'],
          ['Muestreos (3) y Proyectos (6)', '9 entregas', '10%', `M:${w.muestreos ?? '-'} / P:${w.proyectos ?? '-'}`, wc.hasAny ? (wc.pctMuestProy * 100).toFixed(2) + '%' : '-'],
          ['Participación', '10 puntos', '10%', w.participacion ?? '-', wc.hasAny ? (wc.pctParticipacion * 100).toFixed(2) + '%' : '-'],
          ['Disciplina', '10 puntos', '10%', w.disciplina ?? '-', wc.hasAny ? (wc.pctDisciplina * 100).toFixed(2) + '%' : '-'],
          ['TOTAL ACUMULADO / CALIFICACIÓN FINAL', 'Escala 0 - 10', '100%', wc.hasAny ? wc.calificacion.toFixed(2) : 'Pendiente', wc.hasAny ? (wc.totalPct * 100).toFixed(2) + '% (' + wc.estatus + ')' : '-']
        ]
      });

      // Signatures
      const sigY = doc.lastAutoTable.finalY + 28;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.line(30, sigY, 95, sigY);
      doc.text(`Profra. ${cfg.teacher}`, 62.5, sigY + 5, { align: 'center' });
      doc.text('Docente de Grupo', 62.5, sigY + 9, { align: 'center' });

      doc.line(120, sigY, 185, sigY);
      doc.text('Firma de Madre, Padre de Familia o Tutor', 152.5, sigY + 5, { align: 'center' });

      const cleanName = s.name.replace(/\s+/g, '_').slice(0, 28);
      doc.save(`Reporte_Individual_${s.no}_${cleanName}.pdf`);
      showToast(`Reporte PDF individual de ${s.name} descargado`);
      return;
    }

    // GROUP REPORT (Horizontal / Landscape orientation for group tables)
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });
    const stats = computeGroupStats();

    const drawGroupHeader = (subtitle) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text(`${cfg.schoolType} · ${cfg.schoolName}`, 140, 13, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text(`C.C.T. ${cfg.cct}   |   ZONA ${cfg.zone}   |   REGIÓN ${cfg.region}   |   TEL: ${cfg.phone}   |   ${cfg.address}`, 140, 18, { align: 'center' });
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`${subtitle}   ·   GRADO Y GRUPO: ${cfg.group}   ·   CICLO ESCOLAR: ${cfg.cycle} (${period})`, 140, 24, { align: 'center' });
      doc.setFontSize(9);
      doc.text(`DOCENTE: ${cfg.teacher}     |     ALUMNOS: ${stats.totalStudents} (Hombres: ${stats.menCount}, Mujeres: ${stats.womenCount})     |     PROMEDIO GRUPAL: ${stats.groupAvg.toFixed(2)}`, 140, 29, { align: 'center' });
    };

    if (reportType === 'GROUP_FIELDS' || reportType === 'GROUP_BOTH') {
      drawGroupHeader('CONCENTRADO GRUPAL DE CALIFICACIONES POR CAMPO FORMATIVO');
      const bodyRows = state.students.map(s => {
        const g = s.grades[period] || {};
        const f = calcFormativeRow(g);
        const wc = calcWeightedRow(s.weighted[period]);
        return [
          s.no,
          s.name,
          g.lenguajes ?? '-',
          g.saberes ?? '-',
          g.etica ?? '-',
          g.humano ?? '-',
          f.suma.toFixed(1),
          f.prom.toFixed(2),
          wc.hasAny ? wc.calificacion.toFixed(2) : '-',
          (wc.hasAny ? wc.calificacion : f.prom) >= 6 ? 'APROBADO' : 'REPROBADO'
        ];
      });

      doc.autoTable({
        startY: 33,
        theme: 'grid',
        styles: { fontSize: 7.5, cellPadding: 1.4 },
        headStyles: { fillColor: [44, 37, 32], textColor: 255, halign: 'center' },
        columnStyles: {
          0: { halign: 'center', cellWidth: 10 },
          1: { cellWidth: 74 },
          2: { halign: 'center' },
          3: { halign: 'center' },
          4: { halign: 'center' },
          5: { halign: 'center' },
          6: { halign: 'center', fontStyle: 'bold' },
          7: { halign: 'center', fontStyle: 'bold' },
          8: { halign: 'center', fontStyle: 'bold' },
          9: { halign: 'center' }
        },
        head: [['No.', 'NOMBRE DEL ALUMNO', 'LENGUAJES', 'SABERES Y P. C.', 'ÉTICA, NAT. Y SOC.', 'HUMANO Y COM.', 'SUMA', 'PROM. CAMPOS', 'CALIF. PONDERADA', 'ESTATUS']],
        body: bodyRows
      });
    }

    if (reportType === 'GROUP_WEIGHTED' || reportType === 'GROUP_BOTH') {
      if (reportType === 'GROUP_BOTH') doc.addPage('letter', 'landscape');
      drawGroupHeader('CONTROL DE EVALUACIÓN Y PONDERACIONES (100%)');

      const wBody = state.students.map(s => {
        const w = s.weighted[period] || {};
        const c = calcWeightedRow(w);
        return [
          s.no,
          s.name,
          w.examen ?? '-',
          c.hasAny ? (c.pctExamen * 100).toFixed(1) + '%' : '-',
          w.tareas ?? '-',
          c.hasAny ? (c.pctTareas * 100).toFixed(1) + '%' : '-',
          w.trabajos ?? '-',
          c.hasAny ? (c.pctTrabajos * 100).toFixed(1) + '%' : '-',
          w.muestreos ?? '-',
          w.proyectos ?? '-',
          c.hasAny ? (c.pctMuestProy * 100).toFixed(1) + '%' : '-',
          w.participacion ?? '-',
          w.disciplina ?? '-',
          c.hasAny ? (c.totalPct * 100).toFixed(1) + '%' : '-',
          c.hasAny ? c.calificacion.toFixed(2) : '-',
          c.hasAny ? c.estatus : 'PENDIENTE'
        ];
      });

      doc.autoTable({
        startY: 33,
        theme: 'grid',
        styles: { fontSize: 7, cellPadding: 1.2, halign: 'center' },
        headStyles: { fillColor: [23, 138, 104], textColor: 255 },
        columnStyles: { 1: { halign: 'left', cellWidth: 62 } },
        head: [['No.', 'Nombre del Alumno', 'Exam (20)', '% (30%)', 'Tareas (25)', '% (20%)', 'Trab. (30)', '% (20%)', 'Muest (3)', 'Proy (6)', '% (10%)', 'Part (10)', 'Disc (10)', 'Total %', 'Calif (0-10)', 'Estatus']],
        body: wBody
      });
    }

    const pdfFilename = `Reporte_Grupal_${cfg.group.replace(/\s+/g, '')}_${period}.pdf`;
    doc.save(pdfFilename);
    showToast(`Reporte PDF "${pdfFilename}" generado y descargado`);
  }

  // ===================================================================
  // NAVIGATION & VIEW CONTROLLER
  // ===================================================================
  function switchView(viewName) {
    const validViews = ['inicio', 'alumnos', 'asistencia', 'captura', 'evaluaciones', 'reportes', 'configuracion'];
    if (!validViews.includes(viewName)) return;

    if (viewName === 'configuracion') {
      const uData = getCurrentUser();
      if (!uData || (uData.rol !== 'admin' && uData.rol !== 'director')) {
        showToast('⚠️ Acceso restringido: Solo el Director General (Administrador) puede acceder a Configuración');
        return;
      }
    }

    state.currentView = viewName;

    validViews.forEach(v => {
      const el = document.getElementById('view-' + v);
      if (el) {
        if (v === viewName) el.classList.remove('hidden');
        else el.classList.add('hidden');
      }
    });

    // Update Sidebar & Bottom Dock active state
    document.querySelectorAll('.nav-item-btn').forEach(btn => {
      btn.classList.toggle('nav-btn-active', btn.dataset.nav === viewName);
    });
    document.querySelectorAll('.dock-item-btn').forEach(btn => {
      btn.classList.toggle('dock-btn-active', btn.dataset.nav === viewName);
    });

    // Update Section Header Titles
    const titles = {
      inicio: ['Panel General · ' + state.schoolConfig.group, 'Monitoreo académico en tiempo real, evaluación formativa y control ponderado del grupo.'],
      alumnos: ['Gestión de Alumnos · ' + state.schoolConfig.group, 'Administración del padrón estudiantil, expedientes individuales e importación/exportación Excel.'],
      asistencia: ['Control Diario de Asistencias y Justificantes · ' + state.schoolConfig.group, 'Pase de lista diario, registro de inasistencias, retardos y emisión de justificantes oficiales.'],
      captura: ['Captura de Calificaciones · Campos Formativos', 'Edición directa rápida de Lenguajes, Saberes, Ética y De lo Humano con suma y promedio automáticos.'],
      evaluaciones: ['Control de Evaluación y Ponderaciones (100%)', 'Captura de aciertos, tareas, trabajos concluidos, muestreos/proyectos, participación y disciplina.'],
      reportes: ['Generación de Reportes Oficiales (Excel y PDF)', 'Descarga el libro .xlsx con fórmulas activas o genera reportes PDF grupales e individuales listos para impresión.'],
      configuracion: ['Configuración Institucional, Seguridad y Respaldo', 'Personaliza los datos de la escuela, credenciales de acceso docente y copias de seguridad.']
    };

    const [t, sub] = titles[viewName] || titles.inicio;
    document.getElementById('sectionMainTitle').textContent = t;
    document.getElementById('sectionSubTitle').textContent = sub;

    renderAllActiveViews();
  }

  function renderAllActiveViews() {
    renderHeaderAndConfig();
    renderDashboard();
    renderStudentDirectory();
    renderAsistenciaView();
    renderCapturaTable();
    renderWeightedTable();
    renderReportsSection();
  }

  // ===================================================================
  // EVENT LISTENERS & INTERACTION BINDINGS
  // ===================================================================
  function setupEventListeners() {
    // Navigation Buttons (Sidebar + Bottom Dock + Quick GoTo Buttons)
    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        switchView(navBtn.dataset.nav);
        return;
      }

      const gotoBtn = e.target.closest('[data-goto]');
      if (gotoBtn) {
        document.getElementById('notificationsPopover')?.classList.add('hidden');
        switchView(gotoBtn.dataset.goto);
        return;
      }

      const openStuBtn = e.target.closest('[data-open-student]');
      if (openStuBtn) {
        openStudentDetailModal(openStuBtn.dataset.openStudent, 'grades');
        return;
      }

      const openIncBtn = e.target.closest('[data-open-incident]');
      if (openIncBtn) {
        openStudentDetailModal(openIncBtn.dataset.openIncident, 'incidents');
        return;
      }

      const editStuBtn = e.target.closest('[data-edit-student]');
      if (editStuBtn) {
        openStudentFormModal(editStuBtn.dataset.editStudent);
        return;
      }

      const delStuBtn = e.target.closest('[data-delete-student]');
      if (delStuBtn) {
        openDeleteConfirmModal(delStuBtn.dataset.deleteStudent);
        return;
      }
    });

    // Global Period Selector
    document.getElementById('globalPeriodSelect').addEventListener('change', (e) => {
      state.currentPeriod = e.target.value;
      const pdfPeriod = document.getElementById('pdfPeriodSelect');
      if (pdfPeriod) pdfPeriod.value = state.currentPeriod;
      saveState(true, 'Periodo cambiado a ' + e.target.options[e.target.selectedIndex].text);
      renderAllActiveViews();
    });

    // Global Search & Mobile Search
    const handleSearchInput = (val) => {
      state.searchQuery = val;
      const gInput = document.getElementById('globalSearchInput');
      const mInput = document.getElementById('mobileSearchInput');
      const dirInput = document.getElementById('studentDirectorySearch');
      if (gInput && gInput.value !== val) gInput.value = val;
      if (mInput && mInput.value !== val) mInput.value = val;
      if (dirInput && dirInput.value !== val) dirInput.value = val;

      const clearBtn = document.getElementById('clearGlobalSearchBtn');
      if (clearBtn) clearBtn.classList.toggle('hidden', !val);

      renderDashboard();
      renderStudentDirectory();
      renderCapturaTable();
      renderWeightedTable();
    };

    document.getElementById('globalSearchInput').addEventListener('input', (e) => handleSearchInput(e.target.value));
    document.getElementById('mobileSearchInput').addEventListener('input', (e) => handleSearchInput(e.target.value));
    document.getElementById('studentDirectorySearch').addEventListener('input', (e) => handleSearchInput(e.target.value));
    document.getElementById('clearGlobalSearchBtn').addEventListener('click', () => handleSearchInput(''));

    // Notifications Popover Toggle
    document.getElementById('notificationsBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('notificationsPopover').classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
      const pop = document.getElementById('notificationsPopover');
      if (pop && !pop.classList.contains('hidden') && !e.target.closest('#notificationsPopover') && !e.target.closest('#notificationsBtn')) {
        pop.classList.add('hidden');
      }
    });

    // Top Bar & Report Section Primary Buttons
    document.getElementById('manualSaveBtn').addEventListener('click', () => saveState(true, 'Todos los registros han sido guardados'));
    document.getElementById('topDownloadExcelBtn').addEventListener('click', exportFullExcelWorkbook);
    document.getElementById('reportDownloadExcelBtn').addEventListener('click', exportFullExcelWorkbook);
    document.getElementById('btnExportStudentListExcel').addEventListener('click', exportFullExcelWorkbook);

    document.getElementById('topGeneratePdfBtn').addEventListener('click', () => {
      switchView('reportes');
      generatePdfReport();
    });
    document.getElementById('reportGeneratePdfBtn').addEventListener('click', () => generatePdfReport());

    // Filters in Dashboard, Alumnos, Captura, Evaluaciones, Reportes
    document.getElementById('dashFilterStatus').addEventListener('change', renderDashboard);
    document.getElementById('studentGradeFilter').addEventListener('change', renderStudentDirectory);
    document.getElementById('studentGenderFilter').addEventListener('change', renderStudentDirectory);
    document.getElementById('capturaFilterSelect').addEventListener('change', renderCapturaTable);
    document.getElementById('evalWeightedFilter').addEventListener('change', renderWeightedTable);

    document.getElementById('pdfReportTypeSelect').addEventListener('change', renderReportsSection);
    document.getElementById('pdfPeriodSelect').addEventListener('change', renderReportLivePreview);
    document.getElementById('pdfStudentSelect').addEventListener('change', renderReportLivePreview);
    document.getElementById('previewQuickIndividualBtn').addEventListener('click', () => {
      document.getElementById('pdfReportTypeSelect').value = 'INDIVIDUAL';
      renderReportsSection();
    });

    // Direct Table Editing in CAPTURA DE CALIFICACIONES (Formative Fields 0-10)
    document.getElementById('capturaTableBody').addEventListener('input', (e) => {
      const input = e.target.closest('[data-cap-id]');
      if (!input) return;

      const stuId = input.dataset.capId;
      const field = input.dataset.capField;
      const rawVal = input.value.trim();

      const s = state.students.find(x => x.id === stuId);
      if (!s) return;

      if (rawVal === '') {
        input.classList.remove('input-error');
        s.grades[state.currentPeriod][field] = null;
      } else {
        let num = Number(rawVal);
        if (isNaN(num) || num < 0 || num > 10) {
          input.classList.add('input-error');
          showToast('La calificación debe estar en escala de 0 a 10');
          num = Math.max(0, Math.min(10, isNaN(num) ? 0 : num));
          input.value = num;
        } else {
          input.classList.remove('input-error');
        }
        s.grades[state.currentPeriod][field] = num;
      }

      // Update row sum, average, and status immediately without losing input focus
      const f = calcFormativeRow(s.grades[state.currentPeriod]);
      const sumCell = document.getElementById(`cap-sum-${stuId}`);
      const promCell = document.getElementById(`cap-prom-${stuId}`);
      const statusCell = document.getElementById(`cap-status-${stuId}`);

      if (sumCell) sumCell.textContent = f.suma.toFixed(1);
      if (promCell) {
        promCell.textContent = f.prom.toFixed(2);
        promCell.className = `py-2 px-3 text-center font-extrabold ${f.prom >= 6 ? 'text-emerald-800' : (f.hasAny ? 'text-rose-700' : 'text-stone-500')} bg-emerald-50/60`;
      }
      if (statusCell) {
        statusCell.innerHTML = f.isComplete
          ? `<span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">✓ Capturado</span>`
          : `<span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">⏳ Pendiente</span>`;
      }

      updateCapturaSummaryStrip();
      saveState(false);
    });

    // Keyboard Enter / Arrow Down Navigation in Tables
    const handleTableKeyDown = (e, attrName) => {
      if (e.key !== 'Enter' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const input = e.target.closest(`[${attrName}]`);
      if (!input) return;
      e.preventDefault();
      const fieldAttr = attrName === 'data-cap-id' ? 'data-cap-field' : 'data-w-field';
      const fieldVal = input.getAttribute(fieldAttr);
      const allSameCol = Array.from(document.querySelectorAll(`input[${fieldAttr}="${fieldVal}"]`));
      const idx = allSameCol.indexOf(input);
      if (idx === -1) return;
      const nextIdx = e.key === 'ArrowUp' ? Math.max(0, idx - 1) : Math.min(allSameCol.length - 1, idx + 1);
      allSameCol[nextIdx]?.focus();
      allSameCol[nextIdx]?.select();
    };

    document.getElementById('capturaTableBody').addEventListener('keydown', (e) => handleTableKeyDown(e, 'data-cap-id'));
    document.getElementById('weightedTableBody').addEventListener('keydown', (e) => handleTableKeyDown(e, 'data-w-id'));

    // Direct Table Editing in CONTROL DE EVALUACIÓN Y PONDERACIONES (100%)
    document.getElementById('weightedTableBody').addEventListener('input', (e) => {
      const input = e.target.closest('[data-w-id]');
      if (!input) return;

      const stuId = input.dataset.wId;
      const field = input.dataset.wField;
      const maxAllowed = Number(input.dataset.wMax);
      const rawVal = input.value.trim();

      const s = state.students.find(x => x.id === stuId);
      if (!s) return;

      if (rawVal === '') {
        input.classList.remove('input-error');
        s.weighted[state.currentPeriod][field] = null;
      } else {
        let num = Number(rawVal);
        if (isNaN(num) || num < 0 || num > maxAllowed) {
          input.classList.add('input-error');
          showToast(`Valor máximo permitido para ${field.toUpperCase()}: ${maxAllowed}`);
          num = Math.max(0, Math.min(maxAllowed, isNaN(num) ? 0 : num));
          input.value = num;
        } else {
          input.classList.remove('input-error');
        }
        s.weighted[state.currentPeriod][field] = num;
      }

      // Update calculated cells for this student row
      const c = calcWeightedRow(s.weighted[state.currentPeriod]);
      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

      setTxt(`w-pct-examen-${stuId}`, c.hasAny ? (c.pctExamen * 100).toFixed(1) + '%' : '');
      setTxt(`w-pct-tareas-${stuId}`, c.hasAny ? (c.pctTareas * 100).toFixed(1) + '%' : '');
      setTxt(`w-pct-trabajos-${stuId}`, c.hasAny ? (c.pctTrabajos * 100).toFixed(1) + '%' : '');
      setTxt(`w-pct-muestproy-${stuId}`, c.hasAny ? (c.pctMuestProy * 100).toFixed(1) + '%' : '');
      setTxt(`w-pct-part-${stuId}`, c.hasAny ? (c.pctParticipacion * 100).toFixed(1) + '%' : '');
      setTxt(`w-pct-disc-${stuId}`, c.hasAny ? (c.pctDisciplina * 100).toFixed(1) + '%' : '');
      setTxt(`w-totpct-${stuId}`, c.hasAny ? (c.totalPct * 100).toFixed(2) + '%' : '');

      const califEl = document.getElementById(`w-calif-${stuId}`);
      if (califEl) {
        califEl.textContent = c.hasAny ? c.calificacion.toFixed(2) : '';
        califEl.className = `py-1 px-2 text-center font-extrabold text-xs ${c.hasAny ? (c.calificacion >= 6 ? 'text-emerald-800 bg-emerald-50' : 'text-rose-700 bg-rose-50') : ''}`;
      }

      const statusEl = document.getElementById(`w-status-${stuId}`);
      if (statusEl) {
        statusEl.innerHTML = c.hasAny
          ? (c.estatus === 'APROBADO'
              ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">APROBADO</span>'
              : '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">REPROBADO</span>')
          : '<span class="text-stone-400 text-[10px]">Pendiente</span>';
      }

      updateWeightedFooterRow();
      saveState(false);
    });

    // Quick Tools in Captura & Evaluaciones
    document.getElementById('btnSyncWeightedToLenguajes').addEventListener('click', () => {
      let count = 0;
      state.students.forEach(s => {
        const wc = calcWeightedRow(s.weighted[state.currentPeriod]);
        if (wc.hasAny) {
          const rounded = Number(wc.calificacion.toFixed(1));
          s.grades[state.currentPeriod].lenguajes = rounded;
          count++;
        }
      });
      saveState(true, `Calificación ponderada vinculada a Lenguajes en ${count} alumnos`);
      renderAllActiveViews();
    });

    document.getElementById('btnFillDemoGrades').addEventListener('click', () => {
      state.students.forEach((s, idx) => {
        const g = s.grades[state.currentPeriod];
        if (g.lenguajes === null) g.lenguajes = Number((7.2 + ((idx * 3) % 26) / 10).toFixed(1));
        if (g.saberes === null) g.saberes = Number((7.0 + ((idx * 5) % 28) / 10).toFixed(1));
        if (g.etica === null) g.etica = Number((7.4 + ((idx * 7) % 24) / 10).toFixed(1));
        if (g.humano === null) g.humano = Number((7.8 + ((idx * 2) % 22) / 10).toFixed(1));
      });
      saveState(true, 'Campos formativos completados para los 35 alumnos');
      renderAllActiveViews();
    });

    document.getElementById('btnClearExamsSheet').addEventListener('click', () => {
      state.students.forEach(s => {
        s.grades[state.currentPeriod] = { lenguajes: null, saberes: null, etica: null, humano: null };
      });
      saveState(true, 'Hoja EXAMENES restablecida en blanco (0, 0) como el Excel original');
      renderAllActiveViews();
    });

    document.getElementById('btnFillRemainingWeightedDemo').addEventListener('click', () => {
      state.students.forEach((s, idx) => {
        const w = s.weighted[state.currentPeriod];
        const c = calcWeightedRow(w);
        if (!c.hasAny) {
          s.weighted[state.currentPeriod] = {
            examen: 13 + (idx % 8),
            tareas: 17 + (idx % 9),
            trabajos: 21 + (idx % 10),
            muestreos: 2 + (idx % 2),
            proyectos: 4 + (idx % 3),
            participacion: 8 + (idx % 3),
            disciplina: 8 + (idx % 3)
          };
        }
      });
      saveState(true, '35 alumnos evaluados en la Hoja de Control Ponderado');
      renderAllActiveViews();
    });

    // Restablecer lo que recién se borró / limpió
    document.getElementById('btnRestablecerRecienBorrado')?.addEventListener('click', restoreRecienBorrado);
    document.getElementById('btnRestablecerRecienBorradoCap')?.addEventListener('click', restoreRecienBorrado);

    // Conversion Tables Modal (Hoja 3)
    const openConversion = () => {
      renderConversionTablesModal();
      document.getElementById('conversionTablesModal').classList.remove('hidden');
    };
    document.getElementById('openConversionModalBtn').addEventListener('click', openConversion);
    document.getElementById('btnOpenConversionFromEval').addEventListener('click', openConversion);
    document.getElementById('closeConversionModalBtn').addEventListener('click', () => {
      document.getElementById('conversionTablesModal').classList.add('hidden');
    });

    // Bitacora Tab Switchers
    const btnTabGrades = document.getElementById('tabBtnStudentGrades');
    const btnTabInc = document.getElementById('tabBtnStudentIncidents');
    if (btnTabGrades) btnTabGrades.addEventListener('click', () => switchStudentModalTab('grades'));
    if (btnTabInc) btnTabInc.addEventListener('click', () => switchStudentModalTab('incidents'));

    // Add Incident Form Submission
    const addIncForm = document.getElementById('addIncidentForm');
    if (addIncForm) {
      addIncForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const s = state.students.find(x => x.id === activeStudentModalId);
        if (!s) return;

        const dtVal = document.getElementById('incDateTimeInput').value.replace('T', ' ');
        const tipoVal = document.getElementById('incTypeSelect').value;
        const subjVal = document.getElementById('incSubjectInput').value.trim();
        const descVal = document.getElementById('incDescInput').value.trim();
        const agreeVal = document.getElementById('incAgreementInput').value.trim();

        if (!descVal) return;

        const incPayload = {
          id_alumno: s.id_bd || s.no,
          fecha_hora: dtVal,
          tipo: tipoVal,
          materia_momento: subjVal,
          descripcion: descVal,
          compromiso_acuerdo: agreeVal,
          registrado_por: (state.schoolConfig && state.schoolConfig.teacher) ? state.schoolConfig.teacher : 'Profra. Claudia Chavarría'
        };

        const submitBtn = document.getElementById('btnSubmitIncident');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<span>Guardando...</span>';
        }

        let createdInc = null;
        if (typeof AppDB !== 'undefined') {
          try {
            createdInc = await AppDB.createIncident(incPayload);
          } catch (err) {
            console.error('Error guardando en BD:', err);
          }
        }
        if (!createdInc) {
          createdInc = { id_incidencia: 'local_' + Date.now(), ...incPayload };
        }

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>Guardar Reporte en Bitácora</span><span>✓</span>';
        }

        if (!s.incidents) s.incidents = [];
        s.incidents.unshift(createdInc);

        saveState(false);
        renderStudentIncidentsTimeline(s);
        renderStudentDirectory();

        // Clear inputs
        document.getElementById('incDescInput').value = '';
        document.getElementById('incAgreementInput').value = '';
        showToast('✓ Reporte de bitácora registrado exitosamente');
      });
    }

    // Delete Incident Event Delegation
    const incList = document.getElementById('incidentsTimelineList');
    if (incList) {
      incList.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-delete-incident]');
        if (!btn) return;
        const incId = btn.dataset.deleteIncident;
        if (!confirm('¿Deseas eliminar este reporte de la bitácora?')) return;

        const s = state.students.find(x => x.id === activeStudentModalId);
        if (!s || !s.incidents) return;

        if (typeof AppDB !== 'undefined') {
          try {
            await AppDB.deleteIncident(incId);
          } catch (err) {
            console.error('Error eliminando en BD:', err);
          }
        }

        s.incidents = s.incidents.filter(x => String(x.id_incidencia) !== String(incId));
        saveState(false);
        renderStudentIncidentsTimeline(s);
        renderStudentDirectory();
        showToast('Reporte eliminado de la bitácora');
      });
    }

    // Print Bitacora Button
    const btnPrintBitacora = document.getElementById('modalPrintBitacoraBtn');
    if (btnPrintBitacora) {
      btnPrintBitacora.addEventListener('click', () => {
        const s = state.students.find(x => x.id === activeStudentModalId);
        if (!s) return;
        exportStudentBitacoraPdf(s);
      });
    }

    // Student Detail Modal Controls
    document.getElementById('closeStudentDetailModalBtn').addEventListener('click', () => {
      document.getElementById('studentDetailModal').classList.add('hidden');
    });
    document.getElementById('modalPrevStudentBtn').addEventListener('click', () => {
      const idx = state.students.findIndex(x => x.id === activeStudentModalId);
      if (idx > 0) openStudentDetailModal(state.students[idx - 1].id);
    });
    document.getElementById('modalNextStudentBtn').addEventListener('click', () => {
      const idx = state.students.findIndex(x => x.id === activeStudentModalId);
      if (idx !== -1 && idx < state.students.length - 1) openStudentDetailModal(state.students[idx + 1].id);
    });
    document.getElementById('modalDownloadIndividualPdfBtn').addEventListener('click', () => {
      if (activeStudentModalId) generatePdfReport('INDIVIDUAL', activeStudentModalId);
    });

    // Add / Edit Student Modal Controls
    document.getElementById('btnOpenNewStudentModal').addEventListener('click', () => openStudentFormModal(null));
    document.getElementById('dockQuickAddStudentBtn').addEventListener('click', () => openStudentFormModal(null));
    document.getElementById('closeStudentFormModalBtn').addEventListener('click', () => {
      document.getElementById('studentFormModal').classList.add('hidden');
    });
    document.getElementById('cancelStudentFormBtn').addEventListener('click', () => {
      document.getElementById('studentFormModal').classList.add('hidden');
    });

    document.getElementById('studentRecordForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('formStudentId').value;
      const no = Number(document.getElementById('formStudentNo').value);
      const group = document.getElementById('formStudentGroup').value.trim();
      const gender = document.getElementById('formStudentGender').value;
      const name = document.getElementById('formStudentName').value.trim().toUpperCase();
      const notes = document.getElementById('formStudentCurp').value.trim();

      if (!name) return;

      if (id) {
        const stu = state.students.find(x => x.id === id);
        if (stu) {
          stu.no = no;
          stu.group = group;
          stu.gender = gender;
          stu.name = name;
          stu.notes = notes;
        }
        showToast(`Datos de ${name} actualizados`);
      } else {
        const newId = 'stu_' + Date.now();
        const periods = ['DIAGNOSTICO', 'TRIMESTRE_1', 'TRIMESTRE_2', 'TRIMESTRE_3'];
        const grades = {};
        const weighted = {};
        periods.forEach(p => {
          grades[p] = { lenguajes: null, saberes: null, etica: null, humano: null };
          weighted[p] = { examen: null, tareas: null, trabajos: null, muestreos: null, proyectos: null, participacion: null, disciplina: null };
        });
        state.students.push({ id: newId, no, name, gender, group, notes, grades, weighted });
        showToast(`Alumno ${name} registrado en el grupo`);
      }

      state.students.sort((a, b) => a.no - b.no);
      document.getElementById('studentFormModal').classList.add('hidden');
      saveState(false);
      renderAllActiveViews();
    });

    // Delete Student Confirmation Modal
    document.getElementById('cancelDeleteStudentBtn').addEventListener('click', () => {
      document.getElementById('deleteConfirmModal').classList.add('hidden');
      pendingDeleteStudentId = null;
    });
    document.getElementById('confirmDeleteStudentBtn').addEventListener('click', () => {
      if (!pendingDeleteStudentId) return;
      const idx = state.students.findIndex(x => x.id === pendingDeleteStudentId);
      if (idx !== -1) {
        const removedName = state.students[idx].name;
        state.students.splice(idx, 1);
        state.students.forEach((s, i) => { s.no = i + 1; });
        saveState(true, `Alumno ${removedName} eliminado del padrón`);
        renderAllActiveViews();
      }
      document.getElementById('deleteConfirmModal').classList.add('hidden');
      pendingDeleteStudentId = null;
    });

    // Excel File Import Listener (Supports importing "6° A 2026Gm.xlsx" or any updated version)
    document.getElementById('excelImportInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file || typeof XLSX === 'undefined') return;

      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const data = new Uint8Array(evt.target.result);
          const wb = XLSX.read(data, { type: 'array' });

          // Parse EXAMENES sheet if present
          const examSheetName = wb.SheetNames.find(n => n.toUpperCase().includes('EXAMEN')) || wb.SheetNames[0];
          const wsExam = wb.Sheets[examSheetName];
          const rowsExam = XLSX.utils.sheet_to_json(wsExam, { header: 1, defval: null });

          const importedStudents = [];
          rowsExam.forEach((row) => {
            if (!row || row.length < 2) return;
            const noCandidate = Number(row[0]);
            const nameCandidate = String(row[1] || '').trim();
            if (!isNaN(noCandidate) && noCandidate >= 1 && noCandidate <= 100 && nameCandidate && nameCandidate !== 'NOMBRE DEL ALUMNO') {
              // Preserve existing gender if matching name
              const existing = state.students.find(x => x.name.trim() === nameCandidate);
              const periods = ['DIAGNOSTICO', 'TRIMESTRE_1', 'TRIMESTRE_2', 'TRIMESTRE_3'];
              const grades = existing ? JSON.parse(JSON.stringify(existing.grades)) : {};
              const weighted = existing ? JSON.parse(JSON.stringify(existing.weighted)) : {};

              periods.forEach(p => {
                if (!grades[p]) grades[p] = { lenguajes: null, saberes: null, etica: null, humano: null };
                if (!weighted[p]) weighted[p] = { examen: null, tareas: null, trabajos: null, muestreos: null, proyectos: null, participacion: null, disciplina: null };
              });

              const parseScore = (v) => (v !== null && v !== '' && !isNaN(Number(v))) ? Number(v) : null;
              grades[state.currentPeriod] = {
                lenguajes: parseScore(row[2]),
                saberes: parseScore(row[3]),
                etica: parseScore(row[4]),
                humano: parseScore(row[5])
              };

              importedStudents.push({
                id: existing ? existing.id : 'stu_imp_' + noCandidate,
                no: noCandidate,
                name: nameCandidate,
                gender: existing ? existing.gender : 'M',
                group: state.schoolConfig.group,
                notes: existing ? existing.notes : '',
                grades,
                weighted
              });
            }
          });

          // Also check if Hoja2 (Control de Evaluación) exists in uploaded workbook
          const hoja2Name = wb.SheetNames.find(n => n.toLowerCase().includes('hoja2') || n.toLowerCase().includes('control'));
          if (hoja2Name && importedStudents.length > 0) {
            const wsH2 = wb.Sheets[hoja2Name];
            const rowsH2 = XLSX.utils.sheet_to_json(wsH2, { header: 1, defval: null });
            rowsH2.forEach(r => {
              const no = Number(r[0]);
              const stu = importedStudents.find(x => x.no === no);
              if (stu) {
                const pVal = (v) => (v !== null && v !== '' && !isNaN(Number(v))) ? Number(v) : null;
                stu.weighted[state.currentPeriod] = {
                  examen: pVal(r[2]),
                  tareas: pVal(r[4]),
                  trabajos: pVal(r[6]),
                  muestreos: pVal(r[8]),
                  proyectos: pVal(r[9]),
                  participacion: pVal(r[11]),
                  disciplina: pVal(r[13])
                };
              }
            });
          }

          if (importedStudents.length > 0) {
            state.students = importedStudents;
            saveState(true, `Importados ${importedStudents.length} alumnos desde "${file.name}" respetando los datos originales`);
            renderAllActiveViews();
          } else {
            showToast('No se encontraron registros válidos en el archivo seleccionado.');
          }
        } catch (err) {
          console.error(err);
          showToast('Error al procesar el archivo Excel.');
        }
      };
      reader.readAsArrayBuffer(file);
      e.target.value = '';
    });

    // Configuration & Security Forms
    document.getElementById('schoolConfigForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.schoolConfig = {
        schoolType: document.getElementById('cfgSchoolType').value.trim(),
        schoolName: document.getElementById('cfgSchoolName').value.trim(),
        cct: document.getElementById('cfgCct').value.trim(),
        zone: document.getElementById('cfgZone').value.trim(),
        region: document.getElementById('cfgRegion').value.trim(),
        phone: document.getElementById('cfgPhone').value.trim(),
        address: document.getElementById('cfgAddress').value.trim(),
        teacher: document.getElementById('cfgTeacher').value.trim(),
        cycle: document.getElementById('cfgCycle').value.trim(),
        group: document.getElementById('cfgGroup').value.trim()
      };
      saveState(true, 'Configuración institucional actualizada');
      renderAllActiveViews();
    });

    document.getElementById('securityConfigForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.security.username = document.getElementById('cfgUsername').value.trim() || 'docente';
      state.security.password = document.getElementById('cfgPassword').value.trim() || '2026';
      saveState(true, 'Credenciales de seguridad actualizadas');
    });

    // Lock Session / Logout & Login Modal
    const lockBtn = document.getElementById('lockSessionBtn');
    if (lockBtn) {
      lockBtn.addEventListener('click', () => {
        sessionStorage.removeItem(SESSION_AUTH_KEY);
        sessionStorage.removeItem(SESSION_USER_DATA_KEY);
        const pwdInput = document.getElementById('loginPasswordInput');
        if (pwdInput) pwdInput.value = '';
        const errEl = document.getElementById('loginErrorMsg');
        if (errEl) errEl.classList.add('hidden');
        checkSessionAuth();
        showToast('Sesión cerrada correctamente');
      });
    }

    const authForm = document.getElementById('authLoginForm');
    if (authForm) {
      authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const u = document.getElementById('loginUsernameInput').value.trim();
        const p = document.getElementById('loginPasswordInput').value.trim();
        const errEl = document.getElementById('loginErrorMsg');
        const submitBtn = document.getElementById('loginSubmitBtn');

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<span>Verificando...</span>';
        }

        let authenticated = false;
        let docenteObj = null;

        // 1. Validar contra el servidor MySQL
        if (typeof AppDB !== 'undefined' && AppDB.getMode() === 'mysql') {
          const res = await AppDB.login(u, p);
          if (res && res.success) {
            authenticated = true;
            docenteObj = res.docente;
          } else if (res && res.success === false) {
            authenticated = false;
          }
        }

        // 2. Validación de respaldo local (Director local o Docente local)
        if (!authenticated) {
          if ((u.toUpperCase() === 'ADMINISTRADOR' || u.toLowerCase() === 'admin') && p === '123') {
            authenticated = true;
            docenteObj = {
              id: 2,
              nombre: 'DIRECTOR GENERAL',
              usuario: 'ADMINISTRADOR',
              rol: 'admin'
            };
          } else if (state.security && u === state.security.username && p === state.security.password) {
            authenticated = true;
            docenteObj = {
              id: 1,
              nombre: (state.schoolConfig && state.schoolConfig.teacher) || 'Docente',
              usuario: u,
              rol: 'docente',
              group: (state.schoolConfig && state.schoolConfig.group) || '6° A'
            };
          }
        }

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>Acceder al Sistema</span><span>→</span>';
        }

        if (authenticated && docenteObj) {
          sessionStorage.setItem(SESSION_AUTH_KEY, u);
          sessionStorage.setItem(SESSION_USER_DATA_KEY, JSON.stringify(docenteObj));
          document.getElementById('authLockModal').classList.add('hidden');
          if (errEl) errEl.classList.add('hidden');

          checkSessionAuth();
          renderAllActiveViews();

          const welcome = (docenteObj.rol === 'admin' || docenteObj.rol === 'director')
            ? '✓ Sesión iniciada · Bienvenido Director General'
            : `✓ Sesión iniciada · Bienvenida Profra. ${docenteObj.nombre}`;
          showToast(welcome);
        } else {
          if (errEl) {
            errEl.textContent = 'Usuario o contraseña incorrectos. Verifica tus credenciales.';
            errEl.classList.remove('hidden');
          }
        }
      });
    }

    // Modo de captura Entero / Decimal
    document.getElementById('btnGradeModeDecimal')?.addEventListener('click', () => setGradeInputMode('decimal'));
    document.getElementById('btnGradeModeEntero')?.addEventListener('click', () => setGradeInputMode('entero'));
    document.getElementById('btnEvalModeDecimal')?.addEventListener('click', () => setGradeInputMode('decimal'));
    document.getElementById('btnEvalModeEntero')?.addEventListener('click', () => setGradeInputMode('entero'));

    // Selector de Grupo para el Director
    document.getElementById('adminGroupSelect')?.addEventListener('change', async (e) => {
      const selectedGroupId = e.target.value;
      if (!selectedGroupId) return;
      showToast('Cargando información del grupo...');
      const res = await AppDB.loadState(createInitialState, { id_grupo: selectedGroupId });
      if (res && res.state) {
        if (res.state.schoolConfig) state.schoolConfig = { ...state.schoolConfig, ...res.state.schoolConfig };
        if (Array.isArray(res.state.students) && res.state.students.length > 0) {
          state.students = res.state.students;
        }
        renderAllActiveViews();
        showToast(`✓ Grupo activo: ${state.schoolConfig.group} (${state.schoolConfig.teacher})`);
      }
    });

    // Gestión de Docentes: Modal Nuevo Docente
    document.getElementById('btnOpenNuevoDocenteModal')?.addEventListener('click', () => {
      document.getElementById('nuevoDocenteNombre').value = '';
      document.getElementById('nuevoDocenteUsuario').value = '';
      document.getElementById('nuevoDocentePassword').value = '';
      document.getElementById('nuevoDocenteGrado').value = '6';
      document.getElementById('nuevoDocenteSeccion').value = 'B';
      document.getElementById('nuevoDocenteCiclo').value = (state.schoolConfig && state.schoolConfig.cycle) || '2026 - 2027';
      document.getElementById('nuevoDocenteError')?.classList.add('hidden');
      document.getElementById('modalNuevoDocente')?.classList.remove('hidden');
    });

    const closeNuevoDocenteModal = () => document.getElementById('modalNuevoDocente')?.classList.add('hidden');
    document.getElementById('closeModalNuevoDocenteBtn')?.addEventListener('click', closeNuevoDocenteModal);
    document.getElementById('cancelNuevoDocenteBtn')?.addEventListener('click', closeNuevoDocenteModal);

    document.getElementById('formNuevoDocente')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nombre = document.getElementById('nuevoDocenteNombre').value.trim();
      const usuario = document.getElementById('nuevoDocenteUsuario').value.trim();
      const password = document.getElementById('nuevoDocentePassword').value.trim();
      const grado = document.getElementById('nuevoDocenteGrado').value;
      const seccion = document.getElementById('nuevoDocenteSeccion').value;
      const ciclo = document.getElementById('nuevoDocenteCiclo').value.trim();
      const errEl = document.getElementById('nuevoDocenteError');

      const res = await AppDB.createDocente({
        nombre_completo: nombre,
        usuario: usuario,
        password_pin: password,
        rol: 'docente',
        grado: grado,
        seccion: seccion,
        ciclo_escolar: ciclo
      });

      if (res && res.success) {
        closeNuevoDocenteModal();
        showToast(`✓ Docente registrado: ${nombre} (${grado}° ${seccion})`);
        renderDocentesTable();
        renderAdminGroupSelector();
      } else {
        if (errEl) {
          errEl.textContent = res.error || 'Error al registrar docente';
          errEl.classList.remove('hidden');
        }
      }
    });

    // Reasignar Grupo a Docente
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-asignar-docente]');
      if (btn) {
        document.getElementById('asignarDocenteId').value = btn.dataset.asignarDocente;
        document.getElementById('asignarDocenteNombre').textContent = btn.dataset.asignarNombre;
        document.getElementById('asignarGrado').value = btn.dataset.asignarGrado || '1';
        document.getElementById('asignarSeccion').value = btn.dataset.asignarSeccion || 'A';
        document.getElementById('asignarCiclo').value = btn.dataset.asignarCiclo || (state.schoolConfig && state.schoolConfig.cycle) || '2026 - 2027';
        document.getElementById('modalAsignarGrupo')?.classList.remove('hidden');
      }
    });

    const closeAsignarGrupoModal = () => document.getElementById('modalAsignarGrupo')?.classList.add('hidden');
    document.getElementById('closeModalAsignarGrupoBtn')?.addEventListener('click', closeAsignarGrupoModal);
    document.getElementById('cancelAsignarGrupoBtn')?.addEventListener('click', closeAsignarGrupoModal);

    document.getElementById('formAsignarGrupo')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id_docente = document.getElementById('asignarDocenteId').value;
      const grado = document.getElementById('asignarGrado').value;
      const seccion = document.getElementById('asignarSeccion').value;
      const ciclo = document.getElementById('asignarCiclo').value.trim();

      const res = await AppDB.assignGroup({
        id_docente: id_docente,
        grado: grado,
        seccion: seccion,
        ciclo_escolar: ciclo
      });

      if (res && res.success) {
        closeAsignarGrupoModal();
        showToast(`✓ Grupo asignado: ${grado}° ${seccion} (${ciclo})`);
        renderDocentesTable();
        renderAdminGroupSelector();
      } else {
        showToast(res.error || 'Error al asignar grupo');
      }
    });

    // Database JSON Backup & Restore
    document.getElementById('btnExportBackupJson').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Respaldo_SICEP_6A_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Respaldo JSON descargado correctamente');
    });

    document.getElementById('jsonRestoreInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const parsed = JSON.parse(evt.target.result);
          if (parsed && Array.isArray(parsed.students)) {
            state = parsed;
            saveState(true, 'Base de datos restaurada exitosamente desde el respaldo JSON');
            renderAllActiveViews();
          }
        } catch (err) {
          showToast('Archivo de respaldo inválido.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btnFactoryResetApp').addEventListener('click', () => {
      state = buildDefaultState();
      saveState(true, 'Sistema restaurado a los datos originales del Excel 6° A 2026Gm.xlsx');
      renderAllActiveViews();
    });

    // MySQL Database Modal Controls
    const btnOpenMysql = document.getElementById('btnOpenMysqlConfigModal');
    const mysqlModal = document.getElementById('mysqlConfigModal');
    const closeMysqlBtn = document.getElementById('closeMysqlModalBtn');
    const cancelMysqlBtn = document.getElementById('btnCancelMysqlConfig');
    const mysqlForm = document.getElementById('mysqlConfigForm');
    const btnTestMysql = document.getElementById('btnTestMysqlConnection');

    if (btnOpenMysql && mysqlModal) {
      btnOpenMysql.addEventListener('click', () => {
        if (typeof AppDB !== 'undefined') {
          document.getElementById('mysqlApiUrlInput').value = AppDB.getApiUrl();
        }
        mysqlModal.classList.remove('hidden');
      });
    }

    const hideMysqlModal = () => {
      if (mysqlModal) mysqlModal.classList.add('hidden');
    };

    if (closeMysqlBtn) closeMysqlBtn.addEventListener('click', hideMysqlModal);
    if (cancelMysqlBtn) cancelMysqlBtn.addEventListener('click', hideMysqlModal);

    if (mysqlForm) {
      mysqlForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const url = document.getElementById('mysqlApiUrlInput').value.trim();
        if (!url) return;
        if (typeof AppDB !== 'undefined') {
          const ok = await AppDB.setApiUrl(url);
          updateDbUI();
          if (ok) {
            showToast('✓ Conectado exitosamente al servidor MySQL');
          } else {
            showToast('⚠️ No se pudo contactar el servidor en esa URL (Modo Local)');
          }
        }
        hideMysqlModal();
      });
    }

    if (btnTestMysql) {
      btnTestMysql.addEventListener('click', async () => {
        if (typeof AppDB !== 'undefined') {
          const ok = await AppDB.checkServerHealth();
          updateDbUI();
          if (ok) {
            showToast('✓ Conexión exitosa con el servidor MySQL');
          } else {
            showToast('⚠️ Servidor MySQL no detectado. Abre tu servidor en server/ con npm start');
          }
        }
      });
    }

    // Evento de Selección de Grupo para Auditoría del Director
    document.getElementById('adminGroupSelect')?.addEventListener('change', async (e) => {
      const gid = e.target.value;
      if (!gid) return;
      if (typeof AppDB !== 'undefined' && AppDB.getMode() === 'mysql') {
        const res = await AppDB.loadState(buildDefaultState, { id_grupo: gid });
        if (res && res.state) {
          state = {
            ...state,
            ...res.state,
            schoolConfig: { ...state.schoolConfig, ...(res.state.schoolConfig || {}) },
            students: res.state.students || []
          };
          showToast(`Auditoría activada: ${state.schoolConfig.group} (${state.schoolConfig.teacher})`);
          renderAllActiveViews();
        }
      }
    });

    // Eventos del módulo de Asistencia
    document.addEventListener('click', async (e) => {
      // 1. Botón para cambiar estado individual (P, F, R, J)
      const asisBtn = e.target.closest('[data-asis-set]');
      if (asisBtn) {
        const idAlumno = Number(asisBtn.dataset.asisSet);
        const val = asisBtn.dataset.asisVal;
        const rec = currentAsistenciaRecords.find(r => r.id_alumno === idAlumno);
        if (rec) {
          rec.estado = val;
          if (val === 'PRESENTE') {
            rec.motivo_justificante = '';
          }
          updateAsistenciaKPIsAndTable();
        }
        return;
      }

      // 2. Botón para abrir modal de justificante
      const justBtn = e.target.closest('[data-open-justificante]');
      if (justBtn) {
        openJustificanteModal(
          justBtn.dataset.openJustificante,
          justBtn.dataset.nombreAlumno,
          justBtn.dataset.noAlumno,
          justBtn.dataset.motivo
        );
        return;
      }

      // 3. Botones de filtro de asistencia
      const filterBtn = e.target.closest('.btn-asis-filter');
      if (filterBtn) {
        document.querySelectorAll('.btn-asis-filter').forEach(b => {
          b.className = 'btn-asis-filter px-3 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold transition text-[11px] cursor-pointer';
        });
        filterBtn.className = 'btn-asis-filter px-3 py-1 rounded-full bg-stone-900 text-white font-bold transition text-[11px] cursor-pointer';
        currentAsistenciaFilter = filterBtn.dataset.asisFilter || 'ALL';
        updateAsistenciaKPIsAndTable();
        return;
      }
    });

    // Búsqueda en asistencia
    document.getElementById('asistenciaSearchInput')?.addEventListener('input', (e) => {
      currentAsistenciaSearch = e.target.value;
      updateAsistenciaKPIsAndTable();
    });

    // Control de fechas: Anterior, Siguiente, Hoy y Cambio manual
    document.getElementById('btnAsistenciaPrevDay')?.addEventListener('click', () => {
      const fInput = document.getElementById('asistenciaFechaInput');
      if (!fInput) return;
      const d = new Date(fInput.value + 'T00:00:00');
      d.setDate(d.getDate() - 1);
      fInput.value = d.toISOString().slice(0, 10);
      renderAsistenciaView();
    });

    document.getElementById('btnAsistenciaNextDay')?.addEventListener('click', () => {
      const fInput = document.getElementById('asistenciaFechaInput');
      if (!fInput) return;
      const d = new Date(fInput.value + 'T00:00:00');
      d.setDate(d.getDate() + 1);
      fInput.value = d.toISOString().slice(0, 10);
      renderAsistenciaView();
    });

    document.getElementById('btnAsistenciaToday')?.addEventListener('click', () => {
      const fInput = document.getElementById('asistenciaFechaInput');
      if (!fInput) return;
      const d = new Date();
      fInput.value = d.toISOString().slice(0, 10);
      renderAsistenciaView();
    });

    document.getElementById('asistenciaFechaInput')?.addEventListener('change', () => {
      renderAsistenciaView();
    });

    // Marcar Todos Presentes
    document.getElementById('btnAsistenciaMarcarPresentes')?.addEventListener('click', () => {
      currentAsistenciaRecords.forEach(r => {
        r.estado = 'PRESENTE';
        r.motivo_justificante = '';
      });
      updateAsistenciaKPIsAndTable();
      showToast('✓ Todos los alumnos marcados como PRESENTES');
    });

    // Guardar Asistencias del Día
    document.getElementById('btnGuardarAsistencias')?.addEventListener('click', async () => {
      const fecha = document.getElementById('asistenciaFechaInput')?.value || new Date().toISOString().slice(0, 10);
      const u = getCurrentUser();
      const registradoPor = (u && u.nombre) || state.schoolConfig.teacher;
      const idGrupo = (state.schoolConfig && state.schoolConfig.id_grupo) || 1;

      const payload = {
        id_grupo: idGrupo,
        fecha: fecha,
        registrado_por: registradoPor,
        asistencias: currentAsistenciaRecords.map(r => ({
          id_alumno: r.id_alumno,
          estado: r.estado,
          motivo_justificante: r.motivo_justificante
        }))
      };

      const res = await AppDB.saveAsistencias(payload);
      if (res && res.success) {
        showToast(`✓ Asistencias del ${fecha} guardadas exitosamente`);
        renderAsistenciaView();
      } else {
        showToast('Error al guardar asistencias: ' + (res.error || 'Intente nuevamente'));
      }
    });

    // Formulario Modal Justificante
    document.getElementById('closeModalJustificanteBtn')?.addEventListener('click', closeJustificanteModal);
    document.getElementById('cancelModalJustificanteBtn')?.addEventListener('click', closeJustificanteModal);

    document.getElementById('formRegistrarJustificante')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const idAlumno = Number(document.getElementById('justificanteIdAlumno').value);
      const fecha = document.getElementById('justificanteFecha').value;
      const tipoMotivo = document.getElementById('justificanteTipoMotivo').value;
      const detalle = document.getElementById('justificanteMotivoDetalle').value.trim();
      const autoriza = document.getElementById('justificanteAutorizadoPor').value.trim();

      const motivoCompleto = detalle ? `${tipoMotivo}: ${detalle}` : tipoMotivo;

      const res = await AppDB.saveJustificante({
        id_alumno: idAlumno,
        fecha: fecha,
        motivo_justificante: motivoCompleto,
        registrado_por: autoriza
      });

      if (res && res.success) {
        const rec = currentAsistenciaRecords.find(r => r.id_alumno === idAlumno);
        if (rec) {
          rec.estado = 'JUSTIFICADO';
          rec.motivo_justificante = motivoCompleto;
        }
        closeJustificanteModal();
        showToast('✓ Justificante registrado y acreditado exitosamente');
        updateAsistenciaKPIsAndTable();
      } else {
        showToast('Error al registrar justificante: ' + (res.error || 'Intente nuevamente'));
      }
    });

    // Descargar Asistencias en PDF
    document.getElementById('btnExportAsistenciaPdf')?.addEventListener('click', generateAsistenciaPdf);

    // Botones para Calificar de 0 (Limpiar calificaciones)
    document.getElementById('btnResetAllGradesZero')?.addEventListener('click', openLimpiarCalificacionesModal);
    document.getElementById('btnResetWeightedZero')?.addEventListener('click', openLimpiarCalificacionesModal);
    document.getElementById('btnCancelarLimpiarCalifs')?.addEventListener('click', closeLimpiarCalificacionesModal);
    document.getElementById('btnConfirmarLimpiarCalifs')?.addEventListener('click', executeLimpiarCalificaciones);
  }

  function openStudentFormModal(studentId) {
    const modal = document.getElementById('studentFormModal');
    const title = document.getElementById('studentFormModalTitle');
    if (studentId) {
      const s = state.students.find(x => x.id === studentId);
      if (!s) return;
      title.textContent = 'Editar Información del Alumno';
      document.getElementById('formStudentId').value = s.id;
      document.getElementById('formStudentNo').value = s.no;
      document.getElementById('formStudentGroup').value = s.group;
      document.getElementById('formStudentGender').value = s.gender;
      document.getElementById('formStudentName').value = s.name;
      document.getElementById('formStudentCurp').value = s.notes || '';
    } else {
      title.textContent = 'Registrar Nuevo Alumno';
      document.getElementById('formStudentId').value = '';
      document.getElementById('formStudentNo').value = state.students.length + 1;
      document.getElementById('formStudentGroup').value = state.schoolConfig.group;
      document.getElementById('formStudentGender').value = 'M';
      document.getElementById('formStudentName').value = '';
      document.getElementById('formStudentCurp').value = '';
    }
    modal.classList.remove('hidden');
  }

  function openDeleteConfirmModal(studentId) {
    const s = state.students.find(x => x.id === studentId);
    if (!s) return;
    pendingDeleteStudentId = s.id;
    document.getElementById('deleteConfirmStudentName').textContent = `${s.no}. ${s.name}`;
    document.getElementById('deleteConfirmModal').classList.remove('hidden');
  }

  // Initialize Application on Load
  window.addEventListener('DOMContentLoaded', async () => {
    if (typeof AppDB !== 'undefined') {
      await AppDB.init();
      try {
        const res = await AppDB.loadState(buildDefaultState);
        if (res && res.state) {
          const def = buildDefaultState();
          state = {
            ...def,
            ...res.state,
            currentView: state.currentView || res.state.currentView || def.currentView || 'inicio',
            currentPeriod: state.currentPeriod || res.state.currentPeriod || def.currentPeriod || 'DIAGNOSTICO',
            searchQuery: state.searchQuery || res.state.searchQuery || '',
            schoolConfig: { ...def.schoolConfig, ...(res.state.schoolConfig || {}) },
            security: { ...def.security, ...(res.state.security || {}) },
            students: (Array.isArray(res.state.students) && res.state.students.length > 0) ? res.state.students : def.students
          };
        }
      } catch (e) {
        console.warn('DB load error:', e);
      }
    }
    setupEventListeners();
    renderAllActiveViews();
    updateDbUI();
    checkSessionAuth();

    // Reaccionar automáticamente ante cambios de estado en la BD
    window.addEventListener('sicep:db_status_changed', async (e) => {
      updateDbUI();
      if (e.detail && e.detail.mode === 'mysql') {
        try {
          const res = await AppDB.loadState(buildDefaultState);
          if (res && res.state && Array.isArray(res.state.students) && res.state.students.length > 0) {
            state.students = res.state.students;
            if (res.state.schoolConfig) state.schoolConfig = { ...state.schoolConfig, ...res.state.schoolConfig };
            if (res.state.security) state.security = { ...state.security, ...res.state.security };
            renderAllActiveViews();
          }
        } catch (err) {
          console.warn('Sync error:', err);
        }
        showToast('🐬 ¡Conexión con MySQL establecida automáticamente!');
      }
    });

    // Botón de reintento en el encabezado
    const topDbBadge = document.getElementById('topDbStatusBadge');
    if (topDbBadge) {
      topDbBadge.addEventListener('click', async () => {
        showToast('Comprobando conexión con MySQL...');
        if (typeof AppDB !== 'undefined') {
          const ok = await AppDB.checkServerHealth();
          updateDbUI();
          if (ok) {
            showToast('✓ Conectado exitosamente al Servidor MySQL');
          } else {
            showToast('⚠️ No se detecta el servidor MySQL. Ejecuta INICIAR_SERVIDOR.bat');
          }
        }
      });
    }
  });
})();
