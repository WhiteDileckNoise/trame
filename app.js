const STORAGE_KEY = "scroll-presentation-v2-state";
const SIDEBAR_KEY = "scroll-presentation-v2-sidebar";
const SIDEBAR_WIDTH_KEY = "scroll-presentation-v2-sidebar-width";
const PRESENTATION_PROGRESS_KEY = "scroll-presentation-v2-progress";
const PRESENTATION_COMMAND_KEY = "scroll-presentation-v2-command";
const MEDIA_VIEW_KEY = "scroll-presentation-v2-media-view";
const MEDIA_SORT_KEY = "scroll-presentation-v2-media-sort";
const NOTES_FONT_SIZE_KEY = "scroll-presentation-v2-notes-font-size";
const NOTES_FONT_SIZE_DEFAULT = 15;
const NOTES_FONT_SIZE_MIN = 12;
const NOTES_FONT_SIZE_MAX = 28;
const NOTES_FONT_SIZE_STEP = 1;
const SNAP_THRESHOLD = 12;
const HISTORY_LIMIT = 120;
const MIN_PAGE_HEIGHT = 1200;
const MIN_PAGE_WIDTH = 640;
const mode = document.body.dataset.mode || "editor";
const SHAPE_KIND_OPTIONS = [
  { value: "rectangle", label: "Rectangle" },
  { value: "square", label: "Carre" },
  { value: "circle", label: "Cercle" },
  { value: "triangle", label: "Triangle" },
  { value: "line", label: "Ligne" },
];
const LINE_STYLE_OPTIONS = [
  { value: "solid", label: "Plein" },
  { value: "dashed", label: "Tirets" },
  { value: "dotted", label: "Pointilles" },
];
const LINE_END_OPTIONS = [
  { value: "none", label: "Aucune" },
  { value: "arrow", label: "Fleche" },
  { value: "circle", label: "Rond" },
  { value: "square", label: "Carre" },
];
const LINE_DIRECTION_OPTIONS = [
  { value: "horizontal", label: "Horizontale" },
  { value: "vertical", label: "Verticale" },
  { value: "diagonal-down", label: "Diagonale descendante" },
  { value: "diagonal-up", label: "Diagonale montante" },
  { value: "custom", label: "Libre" },
];

const DEFAULT_META = {
  meta: {
    title: "Nouveau cours",
    subtitle: "",
    courseFolder: {
      name: "nouveau-cours",
      path: "",
    },
    pageWidth: 1200,
    pageHeight: 3200,
    responsiveMode: "full",
    readingWidth: 1440,
    background: "#0f0f10",
    foreground: "#f7f0e1",
    accent: "#f08c46",
    surface: "#121212",
  },
};

const DEMO_STATE = {
  meta: structuredClone(DEFAULT_META.meta),
  elements: [
    {
      id: crypto.randomUUID(),
      type: "title",
      name: "Titre principal",
      content: "TIKTOK : LA CHINE VEND EN DIRECT",
      x: 82,
      y: 88,
      width: 980,
      fontSize: 70,
      color: "#f7f0e1",
      z: 1,
    },
    {
      id: crypto.randomUUID(),
      type: "embed",
      name: "Video verticale",
      url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      embedMode: "url",
      iframeCode: "",
      x: 150,
      y: 250,
      width: 420,
      height: 748,
      caption: "@dessousdesimages - ARTE",
      z: 2,
    },
    {
      id: crypto.randomUUID(),
      type: "text",
      name: "Paragraphe",
      content:
        "Prototype V2 : une page scrollable composee librement. La largeur de conception reste fixe, mais l affichage s adapte a l ecran.",
      x: 660,
      y: 312,
      width: 360,
      fontSize: 24,
      color: "#f7f0e1",
      z: 3,
    },
  ],
};

function createEmptyState() {
  return {
    meta: structuredClone(DEFAULT_META.meta),
    elements: [],
  };
}

const TEXT_TYPES = new Set(["title", "text", "caption"]);
const TEXT_FONT_OPTIONS = [
  { value: "default", label: "Police par defaut" },
  { value: "format-1452", label: "Format 1452" },
  { value: "jetbrains-medium", label: "JetBrains Mono Medium" },
  { value: "jetbrains-thin", label: "JetBrains Mono Thin" },
  { value: "jetbrains-thin-italic", label: "JetBrains Mono Thin Italic" },
  { value: "abordage", label: "Abordage" },
  { value: "cirrus-cumulus", label: "Cirrus Cumulus" },
  { value: "avara", label: "Avara" },
];
const TEXT_CASE_OPTIONS = [
  { value: "none", label: "Originale" },
  { value: "uppercase", label: "MAJUSCULES" },
  { value: "lowercase", label: "minuscules" },
  { value: "capitalize", label: "Capitales initiales" },
];
const EXPORT_FONT_ASSETS = [
  "Abordage-Regular.woff2",
  "Abordage-OFL.txt",
  "Avara-Bold.otf",
  "Avara-COPYRIGHT.txt",
  "SIL-OFL-1.1.txt",
  "CirrusCumulus.woff",
  "CirrusCumulus-OFL.txt",
  "Format_1452.otf",
  "Format_1452-OFL.txt",
  "Format_1452-COPYRIGHT.md",
  "JetBrainsMono-OFL.txt",
  "JetBrainsMono-Medium.woff2",
  "JetBrainsMono-Regular.woff2",
  "JetBrainsMono-Thin.woff2",
  "JetBrainsMono-ThinItalic.woff2",
];
let state = createEmptyState();
state = loadState();
let selectedElementId = state.elements[0]?.id ?? null;
let selectedElementIds = new Set(selectedElementId ? [selectedElementId] : []);
let selectedElementOrder = selectedElementId ? [selectedElementId] : [];
let editingElementId = null;
let currentScale = 1;
let editorZoom = 1;
let navigatorDragging = false;
const pdfNavigation = new Map();
const EDITOR_ZOOM_MIN = 0.25;
const EDITOR_ZOOM_MAX = 4;
let dragState = null;
let resizeState = null;
let lineEndpointDragState = null;
let lineDrawState = null;
let lineDrawArmed = false;
let cropDragState = null;
let mediaLibrary = [];
let mediaLibrarySource = "media/";
let mediaLibraryView = loadMediaLibraryView();
let mediaLibrarySort = loadMediaLibrarySort();
let mediaThumbnailObserver = null;
let sidebarResizeState = null;
let activePresentationNoteId = null;
let notesPreviewScale = 1;
let suppressNotesPreviewScroll = false;
let notesPreviewScrollFrame = null;
let lastNotesPreviewCommandId = null;
let presentationCommandId = null;
let activeGuides = [];
let suppressCanvasClickUntil = 0;
let activeImageOverviewContext = null;
let cropModeElementId = null;
let historyEntries = [];
let historyIndex = -1;
let isRestoringHistory = false;
let multiSelectionAlignReference = "group";
let elementClipboard = null;
let pendingSpeakerNoteEdits = new Map();
let speakerNoteSaveTimer = null;
let pageSpaceEditState = null;

const elements = {
  sidebar: document.getElementById("sidebar"),
  sidebarResizer: document.getElementById("sidebar-resizer"),
  hideSidebar: document.getElementById("hide-sidebar"),
  showSidebar: document.getElementById("show-sidebar"),
  pageTitle: document.getElementById("page-title"),
  pageSubtitle: document.getElementById("page-subtitle"),
  courseFolderName: document.getElementById("course-folder-name"),
  courseFolderPath: document.getElementById("course-folder-path"),
  pageWidth: document.getElementById("page-width"),
  pageHeight: document.getElementById("page-height"),
  pageResponsiveMode: document.getElementById("page-responsive-mode"),
  pageReadingWidth: document.getElementById("page-reading-width"),
  extendPage: document.getElementById("extend-page"),
  shrinkPage: document.getElementById("shrink-page"),
  pageSpaceAmount: document.getElementById("page-space-amount"),
  insertPageSpace: document.getElementById("insert-page-space"),
  removePageSpace: document.getElementById("remove-page-space"),
  insertSpaceBeforeSelection: document.getElementById("insert-space-before-selection"),
  pageBackground: document.getElementById("page-background"),
  pageForeground: document.getElementById("page-foreground"),
  pageAccent: document.getElementById("page-accent"),
  pageSurfaceInput: document.getElementById("page-surface-color"),
  pageStage: document.getElementById("page-stage"),
  pageCanvas: document.getElementById("page-canvas"),
  workspaceScroll: document.getElementById("workspace-scroll"),
  presentationShell: document.getElementById("presentation-shell"),
  openNotesWindow: document.getElementById("open-notes-window"),
  pageSizeLabel: document.getElementById("page-size-label"),
  pageScaleLabel: document.getElementById("page-scale-label"),
  mediaLibrary: document.getElementById("media-library"),
  refreshMediaLibrary: document.getElementById("refresh-media-library"),
  mediaViewList: document.getElementById("media-view-list"),
  mediaViewGrid: document.getElementById("media-view-grid"),
  mediaSort: document.getElementById("media-sort"),
  selectionPanel: document.getElementById("selection-panel"),
  selectionEmpty: document.getElementById("selection-empty"),
  layersList: document.getElementById("layers-list"),
  openPresentation: document.getElementById("open-presentation"),
  newEmptyPage: document.getElementById("new-empty-page"),
  exportCourseJson: document.getElementById("export-course-json"),
  exportVersionJson: document.getElementById("export-version-json"),
  exportWebPackage: document.getElementById("export-web-package"),
  importJson: document.getElementById("import-json"),
  resetDemo: document.getElementById("reset-demo"),
  statusText: document.getElementById("status-text"),
  copyCoursePath: document.getElementById("copy-course-path"),
  prepareSave: document.getElementById("prepare-save"),
  deleteElement: document.getElementById("delete-element"),
  bringForward: document.getElementById("bring-forward"),
  sendBackward: document.getElementById("send-backward"),
  notesShell: document.getElementById("notes-shell"),
  notesTitle: document.getElementById("notes-course-title"),
  notesSubtitle: document.getElementById("notes-course-subtitle"),
  notesList: document.getElementById("notes-list"),
  notesFontDecrease: document.getElementById("notes-font-decrease"),
  notesFontIncrease: document.getElementById("notes-font-increase"),
  notesFontSizeValue: document.getElementById("notes-font-size-value"),
  notesPreviewScroll: document.getElementById("notes-preview-scroll"),
  notesPreviewStage: document.getElementById("notes-preview-stage"),
  notesPreviewCanvas: document.getElementById("notes-preview-canvas"),
  notesPreviewViewport: document.getElementById("notes-preview-viewport"),
};

const selectionSections = {
  position: ["Position", "M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3"],
  information: ["Informations", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 8v5m0-8h.01"],
  typography: ["Typographie", "M3 18 9 5l6 13M5 14h8m3 4 2.5-6 2.5 6m-4-2h3"],
  crop: ["Recadrage", "M6 3v15h15M3 6h15v15"],
  transform: ["Transformation", "M8 5H5v3m11-3h3v3m0 8v3h-3m-8 0H5v-3m4-4 3-3 3 3-3 3z"],
  link: ["Hyperlien", "m10 8 3-3a4 4 0 0 1 6 6l-3 3m-2 2-3 3a4 4 0 0 1-6-6l3-3m1 5 6-6"],
  notes: ["Notes de présentation", "M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5"],
};
let activeSelectionSection = null;

bootstrap();

function bootstrap() {
  applySidebarPreference();

  if (mode === "editor") {
    initializeHistory();
    wireEditor();
    renderEditor(true);
    loadMediaLibrary();
  } else if (mode === "presentation") {
    wirePresentationView();
    window.addEventListener("storage", handleStorageRefresh);
    window.addEventListener("resize", () => renderPresentation());
    renderPresentation();
  } else if (mode === "notes") {
    wireNotesView();
    window.addEventListener("storage", handleStorageRefresh);
    window.addEventListener("resize", () => renderNotesView(false));
    renderNotesView(false);
  }
}

function wireEditor() {
  wireSidebarSections();
  wireSidebarMenu();
  wireMetaForm();
  wireLibraryButtons();
  wireSidebarButtons();
  wireSidebarResizer();
  wireActions();
  wireCanvas();
  wireEditorNavigator();
  window.addEventListener("keydown", handleEditorKeydown);
  window.addEventListener("resize", () => {
    renderScene();
    if (mediaLibraryView === "grid") {
      renderMediaLibrary();
    }
  });
  elements.workspaceScroll?.addEventListener(
    "scroll",
    () => {
      syncMediaPlaybackInView();
      updateNavigatorViewport();
    },
    { passive: true },
  );
}

function wirePresentationView() {
  elements.openNotesWindow?.addEventListener("click", () => {
    const notesWindow = openNotesWindow();
    if (!notesWindow) {
      return;
    }
    notesWindow.focus();
  });

  elements.presentationShell?.addEventListener(
    "scroll",
    () => {
      publishPresentationProgress();
      syncMediaPlaybackInView();
    },
    { passive: true },
  );

  ["wheel", "touchstart", "pointerdown", "keydown"].forEach((type) => {
    elements.presentationShell?.addEventListener(type, () => {
      presentationCommandId = null;
    }, { passive: true });
  });
}

function handleEditorKeydown(event) {
  if (mode !== "editor" || document.querySelector(".stl-viewer[open]")) {
    return;
  }

  const key = event.key.toLowerCase();
  const isSaveShortcut = (event.metaKey || event.ctrlKey) && !event.altKey && key === "s";
  const isUndoShortcut = (event.metaKey || event.ctrlKey) && !event.altKey && key === "z" && !event.shiftKey;
  const isRedoShortcut =
    (event.metaKey || event.ctrlKey) &&
    !event.altKey &&
    ((key === "z" && event.shiftKey) || (!event.metaKey && key === "y"));
  const isCopyShortcut = (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && key === "c";
  const isPasteShortcut = (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && key === "v";
  const isDeleteShortcut =
    !event.metaKey &&
    !event.ctrlKey &&
    !event.altKey &&
    (event.key === "Backspace" || event.key === "Delete");

  if (isSaveShortcut) {
    event.preventDefault();
    if (!event.repeat) {
      void saveJsonWithPicker();
    }
    return;
  }

  if (isUndoShortcut || isRedoShortcut) {
    if (shouldIgnoreUndoKeydown(event)) {
      return;
    }

    event.preventDefault();
    if (isRedoShortcut) {
      redoHistory();
    } else {
      undoHistory();
    }
    return;
  }

  if (isCopyShortcut || isPasteShortcut || isDeleteShortcut) {
    if (shouldIgnoreSelectionShortcutKeydown(event)) {
      return;
    }

    event.preventDefault();
    if (isCopyShortcut) {
      copySelectedElementsToClipboard();
    } else if (isPasteShortcut) {
      pasteClipboardElementsAtViewport();
    } else if (isDeleteShortcut) {
      deleteSelectedElement();
    }
    return;
  }

  if (shouldIgnoreEditorKeydown(event)) {
    return;
  }

  let deltaX = 0;
  let deltaY = 0;
  const step = event.shiftKey ? 10 : 1;

  if (event.key === "ArrowLeft") {
    deltaX = -step;
  } else if (event.key === "ArrowRight") {
    deltaX = step;
  } else if (event.key === "ArrowUp") {
    deltaY = -step;
  } else if (event.key === "ArrowDown") {
    deltaY = step;
  } else {
    return;
  }

  const selectedElements = getSelectedElements();
  if (!selectedElements.length) {
    return;
  }

  event.preventDefault();
  activeGuides = [];

  selectedElements.forEach((element) => {
    const maxX = Math.max(0, state.meta.pageWidth - getElementWidth(element));
    const maxY = Math.max(0, state.meta.pageHeight - getElementHeight(element));
    element.x = clampNumber(element.x + deltaX, 0, maxX, element.x);
    element.y = clampNumber(element.y + deltaY, 0, maxY, element.y);
  });

  renderScene();
  syncSelectionFields();
  persistState();
}

function shouldIgnoreEditorKeydown(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) {
    return true;
  }

  const overlayNode = document.querySelector("[data-image-overview-overlay]");
  if (overlayNode?.classList.contains("is-visible")) {
    return true;
  }

  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  if (target.isContentEditable) {
    return true;
  }

  if (target.closest("[data-inline-editor='true']")) {
    return true;
  }

  return Boolean(target.closest("input, textarea, select, button"));
}

function shouldIgnoreUndoKeydown(event) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  if (target.isContentEditable) {
    return true;
  }

  if (target.closest("[data-inline-editor='true']")) {
    return true;
  }

  return Boolean(target.closest("input, textarea, select, button"));
}

function shouldIgnoreSelectionShortcutKeydown(event) {
  const overlayNode = document.querySelector("[data-image-overview-overlay]");
  if (overlayNode?.classList.contains("is-visible")) {
    return true;
  }

  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  if (target.isContentEditable) {
    return true;
  }

  if (target.closest("[data-inline-editor='true']")) {
    return true;
  }

  return Boolean(target.closest("input, textarea, select, button"));
}

function wireNotesView() {
  applySurfaceTheme();
  applyNotesFontSize();

  elements.notesFontDecrease?.addEventListener("click", () => {
    setNotesFontSize(loadNotesFontSize() - NOTES_FONT_SIZE_STEP);
  });

  elements.notesFontIncrease?.addEventListener("click", () => {
    setNotesFontSize(loadNotesFontSize() + NOTES_FONT_SIZE_STEP);
  });

  elements.notesPreviewScroll?.addEventListener(
    "scroll",
    () => {
      if (suppressNotesPreviewScroll || notesPreviewScrollFrame) {
        return;
      }
      notesPreviewScrollFrame = requestAnimationFrame(() => {
        notesPreviewScrollFrame = null;
        publishNotesPreviewCommand();
      });
    },
    { passive: true },
  );

  window.addEventListener("beforeunload", flushSpeakerNoteEdits);
}

function loadNotesFontSize() {
  return clampNumber(
    localStorage.getItem(NOTES_FONT_SIZE_KEY),
    NOTES_FONT_SIZE_MIN,
    NOTES_FONT_SIZE_MAX,
    NOTES_FONT_SIZE_DEFAULT,
  );
}

function syncNotesFontSizeUi(size) {
  if (elements.notesFontSizeValue) {
    elements.notesFontSizeValue.textContent = `${size} px`;
  }

  if (elements.notesFontDecrease) {
    elements.notesFontDecrease.disabled = size <= NOTES_FONT_SIZE_MIN;
  }

  if (elements.notesFontIncrease) {
    elements.notesFontIncrease.disabled = size >= NOTES_FONT_SIZE_MAX;
  }
}

function applyNotesFontSize(size = loadNotesFontSize()) {
  const safeSize = clampNumber(size, NOTES_FONT_SIZE_MIN, NOTES_FONT_SIZE_MAX, NOTES_FONT_SIZE_DEFAULT);
  document.body.style.setProperty("--notes-font-size", `${safeSize}px`);
  elements.notesShell?.style.setProperty("--notes-font-size", `${safeSize}px`);
  elements.notesList?.style.setProperty("--notes-font-size", `${safeSize}px`);
  document.documentElement.style.setProperty("--notes-font-size", `${safeSize}px`);
  syncNotesFontSizeUi(safeSize);
  requestAnimationFrame(resizeSpeakerNoteEditors);
  return safeSize;
}

function setNotesFontSize(size) {
  const safeSize = applyNotesFontSize(size);
  localStorage.setItem(NOTES_FONT_SIZE_KEY, String(safeSize));
}

function wireSidebarSections() {
  document.querySelectorAll(".sidebar-section").forEach((section) => {
    const firstHeadline = section.querySelector(":scope > .section-headline");
    const heading = firstHeadline?.querySelector("h2") || section.querySelector(":scope > h2");
    if (!heading) {
      return;
    }

    let head = firstHeadline;
    if (!head || !head.classList.contains("sidebar-section-head")) {
      if (head) {
        head.classList.add("sidebar-section-head");
      } else {
        head = document.createElement("div");
        head.className = "sidebar-section-head";
        section.insertBefore(head, heading);
        head.append(heading);
      }
    }

    if (!section.classList.contains("sidebar-menu-panel") && !head.querySelector(".sidebar-section-toggle")) {
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "secondary sidebar-section-toggle";
      toggle.setAttribute("aria-expanded", "true");
      toggle.textContent = "_";
      head.append(toggle);
      toggle.addEventListener("click", () => {
        const collapsed = section.classList.toggle("is-collapsed");
        toggle.textContent = collapsed ? "+" : "_";
        toggle.setAttribute("aria-expanded", String(!collapsed));
      });
    }

    let body = section.querySelector(":scope > .sidebar-section-body");
    if (!body) {
      body = document.createElement("div");
      body.className = "sidebar-section-body";
      const children = [...section.children].filter((child) => child !== head);
      children.forEach((child) => body.append(child));
      section.append(body);
    }
  });
}

function wireSidebarMenu() {
  const buttons = [...document.querySelectorAll('.sidebar-menu button[aria-controls^="menu-"]')];
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") !== "true";
      buttons.forEach((item) => {
        const expanded = open && item === button;
        item.setAttribute("aria-expanded", String(expanded));
        document.getElementById(item.getAttribute("aria-controls")).hidden = !expanded;
      });
    });
  });
}

function wireMetaForm() {
  elements.pageTitle.addEventListener("input", () => {
    state.meta.title = elements.pageTitle.value;
    persistAndRender(false);
  });

  elements.pageSubtitle.addEventListener("input", () => {
    state.meta.subtitle = elements.pageSubtitle.value;
    persistAndRender(false);
  });

  elements.courseFolderName.addEventListener("input", () => {
    state.meta.courseFolder.name = elements.courseFolderName.value;
    persistAndRender(false);
  });

  elements.courseFolderPath.addEventListener("input", () => {
    state.meta.courseFolder.path = elements.courseFolderPath.value;
    persistAndRender(false);
    loadMediaLibrary();
  });

  elements.pageWidth.addEventListener("input", () => {
    state.meta.pageWidth = clampNumber(elements.pageWidth.value, 640, 1920, 1200);
    persistAndRender(false);
  });

  elements.pageHeight.addEventListener("input", () => {
    state.meta.pageHeight = clampNumber(
      elements.pageHeight.value,
      MIN_PAGE_HEIGHT,
      Number.POSITIVE_INFINITY,
      3200,
    );
    persistAndRender(false);
  });

  elements.pageResponsiveMode.addEventListener("change", () => {
    state.meta.responsiveMode = elements.pageResponsiveMode.value === "reading" ? "reading" : "full";
    syncResponsiveControls();
    persistAndRender(false);
  });

  elements.pageReadingWidth.addEventListener("input", () => {
    state.meta.readingWidth = clampNumber(elements.pageReadingWidth.value, 900, 2400, 1440);
    persistAndRender(false);
  });

  [
    ["background", elements.pageBackground],
    ["foreground", elements.pageForeground],
    ["accent", elements.pageAccent],
    ["surface", elements.pageSurfaceInput],
  ].forEach(([key, input]) => {
    input.addEventListener("input", () => {
      state.meta[key] = input.value;
      persistAndRender(false);
    });
  });

  elements.extendPage.addEventListener("click", () => {
    state.meta.pageHeight += 800;
    setStatus("Hauteur de page allongee.");
    renderEditor();
  });

  elements.shrinkPage.addEventListener("click", () => {
    state.meta.pageHeight = Math.max(MIN_PAGE_HEIGHT, state.meta.pageHeight - 400);
    setStatus("Hauteur de page reduite.");
    renderEditor();
  });

  elements.insertPageSpace?.addEventListener("click", () => {
    togglePageSpaceEdit("insert");
  });

  elements.removePageSpace?.addEventListener("click", () => {
    togglePageSpaceEdit("remove");
  });

  elements.insertSpaceBeforeSelection?.addEventListener("click", insertSpaceBeforeSelection);

  elements.pageSpaceAmount?.addEventListener("input", () => {
    if (!pageSpaceEditState) {
      return;
    }
    pageSpaceEditState.amount = getPageSpaceAmount();
    renderPageSpacePreview();
  });
}

function wireLibraryButtons() {
  document.querySelectorAll("[data-add-type]").forEach((button) => {
    button.addEventListener("click", () => {
      const isLine = button.dataset.addType === "shape" && button.dataset.shapeKind === "line";
      if (isLine) {
        setLineDrawArmed(!lineDrawArmed);
        return;
      }

      setLineDrawArmed(false);
      const insertionPoint = getViewportInsertionPointForType(button.dataset.addType);
      const element = createElement(button.dataset.addType, insertionPoint);
      state.elements.push(element);
      setSingleSelection(element.id);
      setStatus(`Element ${button.dataset.addType} ajoute.`);
      renderEditor(true);
    });
  });

  elements.mediaViewList?.addEventListener("click", () => {
    setMediaLibraryView("list");
  });

  elements.mediaViewGrid?.addEventListener("click", () => {
    setMediaLibraryView("grid");
  });

  elements.mediaSort?.addEventListener("change", () => {
    setMediaLibrarySort(elements.mediaSort.value);
  });
}

function setLineDrawArmed(armed) {
  if (armed && pageSpaceEditState) {
    cancelPageSpaceEdit(false);
  }
  lineDrawArmed = armed;
  elements.pageCanvas?.classList.toggle("is-drawing-line", armed);
  document.querySelectorAll('[data-add-type="shape"][data-shape-kind="line"]').forEach((button) => {
    button.setAttribute("aria-pressed", String(armed));
  });
  if (armed) {
    setStatus("Ligne : clique sur la page, glisse, puis relache. Echap pour annuler.");
  }
}

function wireSidebarButtons() {
  const collapse = () => {
    document.body.classList.add("sidebar-collapsed");
    localStorage.setItem(SIDEBAR_KEY, "collapsed");
    syncSidebarButtons();
    renderScene();
  };

  const expand = () => {
    document.body.classList.remove("sidebar-collapsed");
    localStorage.setItem(SIDEBAR_KEY, "expanded");
    syncSidebarButtons();
    renderScene();
  };

  elements.hideSidebar.addEventListener("click", collapse);
  elements.showSidebar.addEventListener("click", expand);
}

function wireSidebarResizer() {
  if (!elements.sidebarResizer) {
    return;
  }

  elements.sidebarResizer.addEventListener("pointerdown", (event) => {
    if (window.innerWidth <= 980 || document.body.classList.contains("sidebar-collapsed")) {
      return;
    }

    sidebarResizeState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startWidth: getSidebarWidth(),
    };
    document.body.classList.add("is-resizing-sidebar");
    elements.sidebarResizer.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  const stopSidebarResize = (event) => {
    if (!sidebarResizeState || sidebarResizeState.pointerId !== event.pointerId) {
      return;
    }

    sidebarResizeState = null;
    document.body.classList.remove("is-resizing-sidebar");
  };

  window.addEventListener("pointermove", (event) => {
    if (!sidebarResizeState || sidebarResizeState.pointerId !== event.pointerId) {
      return;
    }

    const delta = event.clientX - sidebarResizeState.startX;
    const nextWidth = clampNumber(sidebarResizeState.startWidth + delta, 260, 720, 360);
    setSidebarWidth(nextWidth);
    renderScene();
    if (mediaLibraryView === "grid") {
      renderMediaLibrary();
    }
  });

  window.addEventListener("pointerup", stopSidebarResize);
  window.addEventListener("pointercancel", stopSidebarResize);
}

function wireActions() {
  elements.refreshMediaLibrary?.addEventListener("click", loadMediaLibrary);
  elements.copyCoursePath.addEventListener("click", copyCoursePath);
  elements.prepareSave.addEventListener("click", prepareSaveInstructions);
  elements.openPresentation.addEventListener("click", openPresentationWindow);
  elements.newEmptyPage.addEventListener("click", () => {
    state = createEmptyState();
    clearSelection();
    editingElementId = null;
    setStatus("Nouvelle page vide chargee.");
    renderEditor(true);
    loadMediaLibrary();
  });
  elements.exportCourseJson.addEventListener("click", () => exportJsonFile("current"));
  elements.exportVersionJson.addEventListener("click", () => exportJsonFile("snapshot"));
  elements.exportWebPackage?.addEventListener("click", exportWebPackage);
  elements.importJson.addEventListener("change", importJsonFile);
  elements.resetDemo.addEventListener("click", () => {
    state = structuredClone(DEMO_STATE);
    setSingleSelection(state.elements[0]?.id ?? null);
    editingElementId = null;
    setStatus("Demo chargee.");
    renderEditor(true);
    loadMediaLibrary();
  });
  elements.deleteElement.addEventListener("click", deleteSelectedElement);
  elements.bringForward.addEventListener("click", () => changeSelectedZ(1));
  elements.sendBackward.addEventListener("click", () => changeSelectedZ(-1));
}

function wireCanvas() {
  elements.pageCanvas.addEventListener("contextmenu", (event) => {
    const target = event.target.closest("[data-element-id]");
    if (!target) {
      if (getSelectedElements().length) {
        event.preventDefault();
        showCanvasContextMenu(event.clientX, event.clientY);
      } else {
        hideCanvasContextMenu();
      }
      return;
    }

    const id = target.dataset.elementId;
    const element = id ? getElementById(id) : null;
    if (!element) {
      return;
    }

    event.preventDefault();
    if (!isElementSelected(id)) {
      selectElementOrGroup(id);
      renderSelectionPanel();
      renderLayersList();
      renderScene();
    }
    showCanvasContextMenu(event.clientX, event.clientY);
  });

  window.addEventListener("pointerdown", (event) => {
    if (!(event.target instanceof HTMLElement) || !event.target.closest(".canvas-context-menu")) {
      hideCanvasContextMenu();
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hideCanvasContextMenu();
      if (lineDrawState) {
        state.elements = state.elements.filter((element) => element.id !== lineDrawState.id);
        lineDrawState = null;
        clearSelection();
        renderScene();
      }
      if (pageSpaceEditState) {
        cancelPageSpaceEdit();
        setStatus("Insertion d espace annulee.");
      }
      setLineDrawArmed(false);
    }
  });

  elements.workspaceScroll?.addEventListener(
    "scroll",
    () => {
      hideCanvasContextMenu();
    },
    { passive: true },
  );

  elements.pageCanvas.addEventListener("pointerdown", (event) => {
    hideCanvasContextMenu();
    if (event.target.closest(".canvas-pdf-controls, [data-stl-preview]")) return;

    if (pageSpaceEditState && event.button === 0) {
      const position = projectPointerToCanvas(event.clientX, event.clientY);
      pageSpaceEditState.y = position.y;
      applyPageSpaceEdit();
      event.preventDefault();
      return;
    }

    if (lineDrawArmed && event.button === 0) {
      const start = projectPointerToCanvas(event.clientX, event.clientY);
      const element = createElement("shape", start);
      Object.assign(element, {
        name: "Ligne",
        shapeKind: "line",
        fillEnabled: false,
        lineDirection: "custom",
      });
      setLineGeometry(element, start, start);
      state.elements.push(element);
      setSingleSelection(element.id);
      lineDrawState = { id: element.id, pointerId: event.pointerId, start };
      elements.pageCanvas.setPointerCapture(event.pointerId);
      event.preventDefault();
      renderScene();
      return;
    }

    if (event.target.closest("[data-delete-element]")) {
      return;
    }

    if (event.target.closest("[data-edit-element]")) {
      return;
    }

    const cropButton = event.target.closest("[data-crop-element]");
    if (cropButton) {
      const target = cropButton.closest("[data-element-id]");
      const id = target?.dataset.elementId;
      const element = id ? getElementById(id) : null;
      if (!element || element.type !== "image") {
        return;
      }

      setSingleSelection(id);
      cropModeElementId = cropModeElementId === id ? null : id;
      if (cropModeElementId === id) {
        element.cropEnabled = true;
      }
      renderSelectionPanel();
      renderLayersList();
      renderScene();
      persistState();
      return;
    }

    const lineEndpointHandle = event.target.closest("[data-line-endpoint]");
    if (lineEndpointHandle) {
      const target = lineEndpointHandle.closest("[data-element-id]");
      const id = target?.dataset.elementId;
      const element = id ? getElementById(id) : null;
      if (!element || element.type !== "shape" || normalizeShapeKind(element.shapeKind) !== "line") {
        return;
      }

      ensureCustomLinePoints(element);
      setSingleSelection(id);
      lineEndpointDragState = {
        id,
        endpoint: lineEndpointHandle.dataset.lineEndpoint === "start" ? "start" : "end",
        pointerId: event.pointerId,
      };
      elements.pageCanvas.setPointerCapture(event.pointerId);
      event.preventDefault();
      return;
    }

    const resizeHandle = event.target.closest("[data-resize-handle]");
    if (resizeHandle) {
      const target = resizeHandle.closest("[data-element-id]");
      const id = target?.dataset.elementId;
      const element = id ? getElementById(id) : null;
      if (!element) {
        return;
      }

      ensureSelectedId(id);
      resizeState = {
        id,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originWidth: element.width || 320,
        originHeight: element.height || 320,
        aspectRatio:
          !TEXT_TYPES.has(element.type) && (element.height || 320) > 0
            ? (element.width || 320) / (element.height || 320)
            : null,
      };
      resizeHandle.setPointerCapture(event.pointerId);
      renderSelectionPanel();
      renderLayersList();
      renderScene();
      return;
    }

    if (event.target.closest("[data-inline-editor='true']")) {
      return;
    }

    const target = event.target.closest("[data-element-id]");

    if (!target) {
      clearSelection();
      editingElementId = null;
      cropModeElementId = null;
      renderSelectionPanel();
      renderLayersList();
      renderScene();
      return;
    }

    const id = target.dataset.elementId;
    const element = getElementById(id);
    if (!element) {
      return;
    }

    if (event.shiftKey) {
      toggleSelection(id);
      renderSelectionPanel();
      renderLayersList();
      renderScene();
      return;
    }

    if (element.groupId) {
      selectElementOrGroup(id);
    } else if (!isElementSelected(id)) {
      setSingleSelection(id);
    } else {
      ensureSelectedId(id);
    }

    if (
      cropModeElementId === id &&
      element.type === "image" &&
      event.target.closest("[data-crop-surface='true']")
    ) {
      cropDragState = {
        id,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originCropX: element.cropX || 0,
        originCropY: element.cropY || 0,
        frameWidth: getElementWidth(element),
        frameHeight: getElementHeight(element),
        zoom: clampNumber(element.cropZoom, 100, 400, 100),
      };
      target.setPointerCapture(event.pointerId);
      renderSelectionPanel();
      renderLayersList();
      renderScene();
      return;
    }

    editingElementId = null;
    const selectedElements = getSelectedElements();
    dragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origins: selectedElements.map((selected) => ({
        id: selected.id,
        originX: selected.x,
        originY: selected.y,
      })),
    };

    target.setPointerCapture(event.pointerId);
    renderSelectionPanel();
    renderLayersList();
    renderScene();
  });

  elements.pageCanvas.addEventListener("pointermove", (event) => {
    if (pageSpaceEditState) {
      const position = projectPointerToCanvas(event.clientX, event.clientY);
      pageSpaceEditState.y = position.y;
      renderPageSpacePreview();
      return;
    }

    if (lineDrawState && lineDrawState.pointerId === event.pointerId) {
      const element = getElementById(lineDrawState.id);
      if (element) {
        setLineGeometry(element, lineDrawState.start, projectPointerToCanvas(event.clientX, event.clientY));
        renderScene();
      }
      return;
    }

    if (lineEndpointDragState && lineEndpointDragState.pointerId === event.pointerId) {
      const element = getElementById(lineEndpointDragState.id);
      if (!element) {
        return;
      }

      const points = getAbsoluteLinePoints(element);
      points[lineEndpointDragState.endpoint] = projectPointerToCanvas(event.clientX, event.clientY);
      setLineGeometry(element, points.start, points.end);
      renderScene();
      syncSelectionFields();
      return;
    }

    if (resizeState && resizeState.pointerId === event.pointerId) {
      const element = getElementById(resizeState.id);
      if (!element) {
        return;
      }

      const deltaX = (event.clientX - resizeState.startX) / currentScale;
      const deltaY = (event.clientY - resizeState.startY) / currentScale;
      if (!TEXT_TYPES.has(element.type) && event.shiftKey && resizeState.aspectRatio) {
        const widthRatio = (resizeState.originWidth + deltaX) / resizeState.originWidth;
        const heightRatio = (resizeState.originHeight + deltaY) / resizeState.originHeight;
        const unclampedScale = Math.max(widthRatio, heightRatio);
        const minScale = Math.max(80 / resizeState.originWidth, 48 / resizeState.originHeight);
        const maxScale = Math.min(3000 / resizeState.originWidth, 3000 / resizeState.originHeight);
        const safeScale = Math.min(maxScale, Math.max(minScale, unclampedScale));

        element.width = Math.round(resizeState.originWidth * safeScale);
        element.height = Math.round(resizeState.originHeight * safeScale);
      } else {
        element.width = clampNumber(resizeState.originWidth + deltaX, 80, 3000, resizeState.originWidth);
        if (!TEXT_TYPES.has(element.type)) {
          element.height = clampNumber(resizeState.originHeight + deltaY, 48, 3000, resizeState.originHeight);
        }
      }
      renderScene();
      syncSelectionFields();
      return;
    }

    if (cropDragState && cropDragState.pointerId === event.pointerId) {
      const element = getElementById(cropDragState.id);
      if (!element) {
        return;
      }

      const deltaX = (event.clientX - cropDragState.startX) / currentScale;
      const deltaY = (event.clientY - cropDragState.startY) / currentScale;
      const zoomFactor = Math.max(1, cropDragState.zoom / 100);

      element.cropX = clampNumber(
        cropDragState.originCropX + (deltaX / Math.max(1, cropDragState.frameWidth)) * (100 / zoomFactor),
        -50,
        50,
        cropDragState.originCropX,
      );
      element.cropY = clampNumber(
        cropDragState.originCropY + (deltaY / Math.max(1, cropDragState.frameHeight)) * (100 / zoomFactor),
        -50,
        50,
        cropDragState.originCropY,
      );
      renderScene();
      renderSelectionPanel();
      return;
    }

    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    const deltaX = (event.clientX - dragState.startX) / currentScale;
    const deltaY = (event.clientY - dragState.startY) / currentScale;
    if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
      dragState.moved = true;
    }
    const placements = dragState.origins
      .map((origin) => {
        const element = getElementById(origin.id);
        if (!element) {
          return null;
        }

        return {
          id: origin.id,
          x: Math.round(Math.max(0, origin.originX + deltaX)),
          y: Math.round(Math.max(0, origin.originY + deltaY)),
          width: getElementWidth(element),
          height: getElementHeight(element),
        };
      })
      .filter(Boolean);

    const snap = resolveSnapForPlacements(placements);

    placements.forEach((placement) => {
      const element = getElementById(placement.id);
      if (!element) {
        return;
      }

      element.x = Math.round(Math.max(0, placement.x + snap.adjustX));
      element.y = Math.round(Math.max(0, placement.y + snap.adjustY));
    });
    activeGuides = snap.guides;
    renderScene();
    syncSelectionFields();
  });

  const stopDrag = (event) => {
    if (lineDrawState && lineDrawState.pointerId === event.pointerId) {
      const element = getElementById(lineDrawState.id);
      const end = projectPointerToCanvas(event.clientX, event.clientY);
      const distance = Math.hypot(end.x - lineDrawState.start.x, end.y - lineDrawState.start.y);
      if (event.type === "pointercancel" || distance < 4) {
        state.elements = state.elements.filter((item) => item.id !== lineDrawState.id);
        clearSelection();
        setStatus("Ligne annulee : clique et glisse pour tracer.");
      } else if (element) {
        setLineGeometry(element, lineDrawState.start, end);
        setStatus("Ligne tracee. Glisse ses extremites pour la modifier.");
        setLineDrawArmed(false);
      }
      suppressCanvasClickUntil = Date.now() + 180;
      lineDrawState = null;
      renderEditor(true);
      return;
    }

    if (lineEndpointDragState && lineEndpointDragState.pointerId === event.pointerId) {
      suppressCanvasClickUntil = Date.now() + 180;
      lineEndpointDragState = null;
      persistState();
      renderSelectionPanel();
      renderScene();
      return;
    }

    if (resizeState && resizeState.pointerId === event.pointerId) {
      suppressCanvasClickUntil = Date.now() + 180;
      resizeState = null;
      activeGuides = [];
      persistState();
      renderScene();
      return;
    }

    if (cropDragState && cropDragState.pointerId === event.pointerId) {
      suppressCanvasClickUntil = Date.now() + 180;
      cropDragState = null;
      persistState();
      renderScene();
      return;
    }

    if (dragState && dragState.pointerId === event.pointerId) {
      if (dragState.moved) {
        suppressCanvasClickUntil = Date.now() + 180;
      }
      dragState = null;
      activeGuides = [];
      persistState();
      renderScene();
    }
  };

  elements.pageCanvas.addEventListener("pointerup", stopDrag);
  elements.pageCanvas.addEventListener("pointercancel", stopDrag);
  window.addEventListener("pointerup", stopDrag);
  window.addEventListener("pointercancel", stopDrag);
  elements.pageCanvas.addEventListener("dblclick", (event) => {
    enterInlineEditingFromTarget(event.target);
  });
  elements.pageCanvas.addEventListener("click", (event) => {
    if (Date.now() < suppressCanvasClickUntil) {
      return;
    }

    const deleteButton = event.target.closest("[data-delete-element]");
    if (deleteButton) {
      deleteSelectedElement();
      return;
    }

    const editButton = event.target.closest("[data-edit-element]");
    if (editButton) {
      const target = editButton.closest("[data-element-id]");
      const id = target?.dataset.elementId;
      const element = id ? getElementById(id) : null;
      if (element && TEXT_TYPES.has(element.type)) {
        setSingleSelection(id);
        editingElementId = id;
        renderSelectionPanel();
        renderLayersList();
        renderScene();
        requestAnimationFrame(() => focusEditableElement(id));
      }
      return;
    }

    if (openImageOverviewFromTarget(event.target)) {
      return;
    }

    if (event.detail >= 2) {
      enterInlineEditingFromTarget(event.target);
      return;
    }
  });

  const clearDropTarget = () => {
    elements.pageCanvas.classList.remove("is-drop-target");
  };

  elements.pageCanvas.addEventListener("dragover", (event) => {
    event.preventDefault();
    elements.pageCanvas.classList.add("is-drop-target");
  });
  elements.pageCanvas.addEventListener("dragleave", clearDropTarget);
  elements.pageCanvas.addEventListener("drop", (event) => {
    event.preventDefault();
    clearDropTarget();
    const payload = event.dataTransfer?.getData("application/json");
    if (!payload) {
      return;
    }

    try {
      const item = JSON.parse(payload);
      const galleryTarget = event.target.closest("[data-gallery-drop='true']");
      const galleryId = galleryTarget?.closest("[data-element-id]")?.dataset.elementId;
      if (galleryId && item.type === "image") {
        const gallery = getElementById(galleryId);
        if (gallery?.type === "gallery") {
          addImageToGallery(gallery, item);
          setSingleSelection(gallery.id);
          setStatus(`${item.name} ajoute a la galerie.`);
          renderEditor(true);
          return;
        }
      }

      const position = projectPointerToCanvas(event.clientX, event.clientY);
      insertMediaItem(item, position);
    } catch (error) {
      setStatus("Impossible de lire le media depose.");
    }
  });
}

function renderEditor(refreshSelection = false) {
  renderEditorInternal(refreshSelection, { persist: true, recordHistory: true });
}

function renderEditorInternal(refreshSelection = false, options = {}) {
  reconcileSelection();
  syncMetaForm();
  renderScene();
  renderLayersList();
  if (refreshSelection) {
    renderSelectionPanel();
  }
  if (options.persist !== false) {
    persistState({ recordHistory: options.recordHistory !== false });
  }
}

function renderPresentation() {
  state = loadState();
  renderScene();
  requestAnimationFrame(() => publishPresentationProgress());
}

function renderNotesView(shouldAutoScroll = true) {
  state = loadState();
  applySurfaceTheme();

  if (elements.notesTitle) {
    elements.notesTitle.textContent = state.meta.title || "Notes de presentation";
  }

  if (elements.notesSubtitle) {
    elements.notesSubtitle.textContent = state.meta.subtitle || "";
  }

  if (!elements.notesList) {
    return;
  }

  const noteElements = getElementsWithNotes();
  elements.notesList.innerHTML = "";
  renderNotesPageStrip();

  if (!noteElements.length) {
    const empty = document.createElement("div");
    empty.className = "notes-empty";
    empty.textContent = "Aucune note pour le moment. Ajoute des notes dans les blocs depuis l editeur.";
    elements.notesList.append(empty);
    activePresentationNoteId = null;
    return;
  }

  noteElements.forEach((element) => {
    const card = document.createElement("article");
    card.className = "speaker-note";
    card.dataset.noteId = element.id;

    const content = document.createElement("div");
    content.className = "speaker-note__content";

    const meta = document.createElement("div");
    meta.className = "speaker-note__meta";
    meta.innerHTML = `<span>${escapeHtml(elementLabel(element.type))}</span><span>y ${element.y}</span>`;

    const title = document.createElement("h2");
    title.className = "speaker-note__title";
    title.textContent = describeElementForNotes(element);

    const body = document.createElement("textarea");
    body.className = "speaker-note__body";
    body.value = normalizeEditableText(element.notes || "");
    body.rows = 1;
    body.spellcheck = true;
    body.dataset.speakerNoteEditor = "true";
    body.setAttribute("aria-label", `Modifier la note associee a ${describeElementForNotes(element)}`);
    body.addEventListener("input", () => {
      queueSpeakerNoteEdit(element.id, body.value);
      resizeSpeakerNoteEditor(body);
    });
    body.addEventListener("blur", flushSpeakerNoteEdits);

    content.append(meta, title, body);
    card.append(content);
    elements.notesList.append(card);
    requestAnimationFrame(() => resizeSpeakerNoteEditor(body));
  });

  syncNotesProgress(shouldAutoScroll);
}

function queueSpeakerNoteEdit(elementId, value) {
  const normalizedValue = normalizeEditableText(value);
  const localElement = state.elements.find((element) => element.id === elementId);
  if (localElement) {
    localElement.notes = normalizedValue;
  }
  pendingSpeakerNoteEdits.set(elementId, normalizedValue);
  window.clearTimeout(speakerNoteSaveTimer);
  speakerNoteSaveTimer = window.setTimeout(flushSpeakerNoteEdits, 180);
}

function flushSpeakerNoteEdits() {
  window.clearTimeout(speakerNoteSaveTimer);
  speakerNoteSaveTimer = null;
  if (!pendingSpeakerNoteEdits.size) {
    return;
  }

  const latestState = loadState();
  pendingSpeakerNoteEdits.forEach((value, elementId) => {
    const element = latestState.elements.find((item) => item.id === elementId);
    if (element) {
      element.notes = value;
    }
  });
  pendingSpeakerNoteEdits.clear();
  state = latestState;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resizeSpeakerNoteEditor(editor) {
  if (!(editor instanceof HTMLTextAreaElement)) {
    return;
  }
  editor.style.height = "auto";
  editor.style.height = `${Math.max(editor.scrollHeight, 44)}px`;
}

function resizeSpeakerNoteEditors() {
  document.querySelectorAll("[data-speaker-note-editor='true']").forEach(resizeSpeakerNoteEditor);
}

function renderNotesPageStrip() {
  if (!elements.notesPreviewCanvas || !elements.notesPreviewStage || !elements.notesPreviewScroll) {
    return;
  }

  const pageWidth = Math.max(MIN_PAGE_WIDTH, state.meta.pageWidth);
  const pageHeight = Math.max(MIN_PAGE_HEIGHT, state.meta.pageHeight);
  const canvas = elements.notesPreviewCanvas;
  canvas.innerHTML = "";
  canvas.style.width = `${pageWidth}px`;
  canvas.style.height = `${pageHeight}px`;
  canvas.style.background = state.meta.background;

  state.elements
    .slice()
    .sort((a, b) => a.z - b.z)
    .forEach((element) => {
      const previewElement = {
        ...element,
        autoplay: false,
        playOnView: false,
        controls: false,
        muted: true,
      };
      canvas.append(renderElementNode(previewElement));
    });

  requestAnimationFrame(() => {
    if (!canvas.isConnected) {
      return;
    }
    const availableWidth = Math.max(120, elements.notesPreviewScroll.clientWidth - 24);
    notesPreviewScale = Math.min(1, availableWidth / pageWidth);
    canvas.style.transform = `scale(${notesPreviewScale})`;
    elements.notesPreviewStage.style.width = `${Math.round(pageWidth * notesPreviewScale)}px`;
    elements.notesPreviewStage.style.height = `${Math.round(pageHeight * notesPreviewScale)}px`;
    const progress = getPresentationProgress();
    syncNotesPreviewToProgress(progress, progress?.commandId !== lastNotesPreviewCommandId);
  });
}

function syncMetaForm() {
  elements.pageTitle.value = state.meta.title || "";
  elements.pageSubtitle.value = state.meta.subtitle || "";
  elements.courseFolderName.value = state.meta.courseFolder?.name || "";
  elements.courseFolderPath.value = state.meta.courseFolder?.path || "";
  elements.pageWidth.value = state.meta.pageWidth;
  elements.pageHeight.value = state.meta.pageHeight;
  elements.pageResponsiveMode.value = state.meta.responsiveMode || "full";
  elements.pageReadingWidth.value = state.meta.readingWidth || 1440;
  syncResponsiveControls();
  elements.pageBackground.value = state.meta.background;
  elements.pageForeground.value = state.meta.foreground;
  elements.pageAccent.value = state.meta.accent;
  elements.pageSurfaceInput.value = state.meta.surface;
}

function renderScene() {
  applySurfaceTheme();
  updateStageScale();
  elements.pageCanvas.innerHTML = "";

  state.elements
    .slice()
    .sort((a, b) => a.z - b.z)
    .forEach((element) => {
      elements.pageCanvas.append(renderElementNode(element));
    });

  if (mode === "editor" && activeGuides.length) {
    activeGuides.forEach((guide) => {
      elements.pageCanvas.append(renderGuide(guide));
    });
  }

  if (mode === "editor" && pageSpaceEditState) {
    renderPageSpacePreview();
  }

  if (mode === "editor") {
    elements.pageSizeLabel.textContent = `${state.meta.pageWidth} x ${state.meta.pageHeight}`;
    updateEditorZoomUi();
    renderEditorNavigator();
  }

  requestAnimationFrame(() => syncMediaPlaybackInView());
}

function syncResponsiveControls() {
  if (!elements.pageReadingWidth || !elements.pageResponsiveMode) {
    return;
  }

  elements.pageReadingWidth.disabled = elements.pageResponsiveMode.value !== "reading";
}

function renderElementNode(element) {
  const embedData = element.type === "embed" ? resolveEmbedData(element) : null;
  const isPdf = embedData?.type === "iframe" && isPdfEmbedSource(embedData.src);
  const hyperlink = mode === "presentation" && element.type !== "file" && !isPdf ? normalizeHyperlink(element.linkUrl) : "";
  const node = document.createElement(hyperlink ? "a" : "article");
  node.className = "canvas-element";
  node.dataset.elementId = element.id;
  node.style.left = `${element.x}px`;
  node.style.top = `${element.y}px`;
  node.style.width = `${element.width || 320}px`;
  if (element.height) {
    node.style.height = `${element.height}px`;
  }
  node.style.zIndex = String(element.z);

  if (hyperlink) {
    node.classList.add("is-hyperlink");
    node.href = hyperlink;
    node.title = `Ouvrir le lien : ${hyperlink}`;
    if (element.linkNewTab !== false) {
      node.target = "_blank";
      node.rel = "noopener noreferrer";
    }
  }

  if (isElementSelected(element.id) && mode === "editor") {
    node.classList.add("is-selected");
  }

  if (element.type === "title") {
    node.append(renderTextElement(element, "canvas-title", element.fontSize || 72));
  } else if (element.type === "text") {
    node.append(renderTextElement(element, "canvas-text", element.fontSize || 26));
  } else if (element.type === "caption") {
    node.append(renderTextElement(element, "canvas-caption", element.fontSize || 16));
  } else if (element.type === "image") {
    node.append(renderImageBox(element));
  } else if (element.type === "shape") {
    node.append(renderShapeBox(element));
  } else if (element.type === "gallery") {
    node.append(renderGalleryBox(element));
  } else if (element.type === "video") {
    node.append(renderVideoBox(element));
  } else if (element.type === "audio") {
    node.append(renderAudioBox(element));
  } else if (element.type === "embed") {
    node.append(renderEmbedBox(element, embedData, isPdf));
  } else if (element.type === "file") {
    node.append(renderFileBox(element));
  }

  if (element.type === "video" && mode === "editor") {
    node.append(createVideoEditorGrabFrame());
  }

  if (element.id === selectedElementId && mode === "editor") {
    if (TEXT_TYPES.has(element.type) && editingElementId !== element.id) {
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "canvas-edit-button";
      editButton.dataset.editElement = "true";
      editButton.setAttribute("aria-label", "Editer le texte");
      editButton.textContent = "editer";
      node.append(editButton);
    }

    if (element.type === "image") {
      const cropButton = document.createElement("button");
      cropButton.type = "button";
      cropButton.className = "canvas-crop-button";
      cropButton.dataset.cropElement = "true";
      cropButton.setAttribute("aria-label", "Activer le recadrage");
      cropButton.textContent = cropModeElementId === element.id ? "ok" : "crop";
      node.append(cropButton);
    }

    if (element.type === "shape" && normalizeShapeKind(element.shapeKind) === "line") {
      appendLineEndpointHandles(node, element);
    }

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "canvas-delete-button";
    deleteButton.dataset.deleteElement = "true";
    deleteButton.setAttribute("aria-label", "Supprimer le bloc");
    deleteButton.textContent = "x";
    node.append(deleteButton);

    if (element.type !== "shape" || normalizeShapeKind(element.shapeKind) !== "line") {
      const handle = document.createElement("button");
      handle.type = "button";
      handle.className = "canvas-resize-handle";
      handle.dataset.resizeHandle = "true";
      handle.setAttribute("aria-label", "Redimensionner");
      node.append(handle);
    }
  }

  return node;
}

function createVideoEditorGrabFrame() {
  const frame = document.createElement("div");
  frame.className = "canvas-video-grab-frame";
  frame.setAttribute("aria-hidden", "true");

  ["top", "right", "bottom", "left"].forEach((side) => {
    const handle = document.createElement("span");
    handle.className = `canvas-video-grab-frame__handle canvas-video-grab-frame__handle--${side}`;
    handle.dataset.videoGrabHandle = "true";
    if (side === "top") {
      handle.textContent = "Deplacer";
    }
    frame.append(handle);
  });

  return frame;
}

function appendLineEndpointHandles(node, element) {
  const width = getElementWidth(element);
  const height = getElementHeight(element);
  const strokeWidth = clampNumber(element.strokeWidth, 0, 64, 2);
  const points = getLinePoints(
    element,
    width,
    height,
    getLinePadding(width, height, strokeWidth),
  );

  [
    { endpoint: "start", x: points.x1, y: points.y1, label: "Deplacer le debut de la ligne" },
    { endpoint: "end", x: points.x2, y: points.y2, label: "Deplacer la fin de la ligne" },
  ].forEach((handleData) => {
    const handle = document.createElement("button");
    handle.type = "button";
    handle.className = `canvas-line-handle canvas-line-handle--${handleData.endpoint}`;
    handle.dataset.lineEndpoint = handleData.endpoint;
    handle.setAttribute("aria-label", handleData.label);
    handle.style.left = `${handleData.x}px`;
    handle.style.top = `${handleData.y}px`;
    node.append(handle);
  });
}

function renderTextElement(element, className, fontSize) {
  const isEditable = mode === "editor" && element.id === editingElementId;
  const textAlign = normalizeTextAlign(element.textAlign, defaultTextAlignFor(element.type));
  const lineHeight = clampFloat(element.lineHeight, 0.7, 3, defaultLineHeightFor(element.type));
  const fontFamily = getTextFontStack(element.fontFamily, element.type);
  const textCase = normalizeTextCase(element.textCase, defaultTextCaseFor(element.type));
  const letterSpacing = normalizeLetterSpacing(element.letterSpacing, element.type, element.fontFamily);

  if (!isEditable) {
    const node = document.createElement("div");
    node.className = className;
    node.style.setProperty("--font-size", `${fontSize}px`);
    node.style.setProperty("--element-color", element.color || state.meta.foreground);
    node.style.setProperty("--element-font-family", fontFamily);
    node.style.textAlign = textAlign;
    node.style.lineHeight = String(lineHeight);
    node.style.textTransform = textCase;
    node.style.letterSpacing = `${letterSpacing}em`;
    node.textContent = element.content || "";
    return node;
  }

  const editor = document.createElement("textarea");
  editor.className = `${className} canvas-inline-editor`;
  editor.value = element.content || "";
  editor.spellcheck = true;
  editor.dataset.inlineEditor = "true";
  editor.style.setProperty("--font-size", `${fontSize}px`);
  editor.style.setProperty("--element-color", element.color || state.meta.foreground);
  editor.style.setProperty("--element-font-family", fontFamily);
  editor.style.textAlign = textAlign;
  editor.style.lineHeight = String(lineHeight);
  editor.style.textTransform = textCase;
  editor.style.letterSpacing = `${letterSpacing}em`;

  const syncHeight = () => {
    editor.style.height = "auto";
    editor.style.height = `${Math.max(editor.scrollHeight, 32)}px`;
  };

  editor.addEventListener("input", () => {
    element.content = normalizeEditableText(editor.value);
    persistState();
    syncHeight();
  });

  editor.addEventListener("blur", () => {
    element.content = normalizeEditableText(editor.value);
    persistState();
    renderLayersList();
    if (editingElementId === element.id) {
      editingElementId = null;
      renderScene();
    }
  });

  editor.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      editor.blur();
    }
  });

  requestAnimationFrame(syncHeight);
  return editor;
}

function enterInlineEditingFromTarget(targetNode) {
  if (
    targetNode.closest("[data-delete-element]") ||
    targetNode.closest("[data-resize-handle]") ||
    targetNode.closest("[data-inline-editor='true']")
  ) {
    return;
  }

  const target = targetNode.closest("[data-element-id]");
  if (!target) {
    return;
  }

  const id = target.dataset.elementId;
  const element = getElementById(id);
  if (!element || !TEXT_TYPES.has(element.type)) {
    return;
  }

  setSingleSelection(id);
  editingElementId = id;
  renderSelectionPanel();
  renderLayersList();
  renderScene();
  requestAnimationFrame(() => focusEditableElement(id));
}

function renderImageBox(element) {
  const box = document.createElement("div");
  box.className = "canvas-media";
  const frame = document.createElement("div");
  frame.className = "canvas-media-frame";
  frame.classList.toggle("is-cropped", Boolean(element.cropEnabled));
  frame.classList.toggle("is-crop-editing", mode === "editor" && cropModeElementId === element.id);
  frame.dataset.cropSurface = "true";
  frame.draggable = false;
  const image = document.createElement("img");
  image.src = element.src || "";
  image.alt = element.alt || "";
  image.draggable = false;
  image.style.objectFit = element.cropEnabled ? "cover" : "contain";
  image.style.objectPosition = `${50 + clampNumber(element.cropX, -50, 50, 0)}% ${50 + clampNumber(element.cropY, -50, 50, 0)}%`;
  image.style.transformOrigin = "center center";
  image.style.transform = buildImageTransform(element);
  image.style.opacity = String(clampNumber(element.opacity, 0, 100, 100) / 100);
  if (!normalizeHyperlink(element.linkUrl)) {
    bindImageOverviewTrigger(image, element.src || "", element.alt || "");
  }
  frame.append(image);

  if (mode === "editor" && cropModeElementId === element.id) {
    const hint = document.createElement("div");
    hint.className = "canvas-crop-hint";
    hint.textContent = "Glisse dans l image pour ajuster le cadrage";
    frame.append(hint);
  }

  box.append(frame);

  if (element.caption) {
    const caption = document.createElement("div");
    caption.className = "canvas-caption";
    caption.style.setProperty("--font-size", "10px");
    caption.textContent = element.caption;
    box.append(caption);
  }

  return box;
}

function buildImageTransform(element) {
  const zoom = element.cropEnabled ? clampNumber(element.cropZoom, 100, 400, 100) / 100 : 1;
  const rotation = clampNumber(element.rotation, -180, 180, 0);
  const scaleX = (element.mirrorX ? -1 : 1) * zoom;
  const scaleY = (element.mirrorY ? -1 : 1) * zoom;
  return `rotate(${rotation}deg) scale(${scaleX}, ${scaleY})`;
}

function renderShapeBox(element) {
  const box = document.createElement("div");
  box.className = "canvas-shape";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const width = Math.max(1, getElementWidth(element));
  const height = Math.max(1, getElementHeight(element));
  const strokeWidth = clampNumber(element.strokeWidth, 0, 64, 2);
  const inset = strokeWidth / 2;
  const safeWidth = Math.max(1, width - strokeWidth);
  const safeHeight = Math.max(1, height - strokeWidth);
  const kind = normalizeShapeKind(element.shapeKind);

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  svg.style.opacity = String(clampNumber(element.opacity, 0, 100, 100) / 100);

  let shapeNode;

  if (kind === "line") {
    const markerSize = getLineMarkerSize(strokeWidth);
    const markerPadding = getLinePadding(width, height, strokeWidth);
    const points = getLinePoints(element, width, height, markerPadding);
    const markerPrefix = `line-${String(element.id).replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    const startMarkerId = appendLineMarker(
      defs,
      `${markerPrefix}-start`,
      element.strokeEnabled === false ? "none" : normalizeLineEnd(element.lineStart),
      element.strokeColor || state.meta.foreground,
      markerSize,
    );
    const endMarkerId = appendLineMarker(
      defs,
      `${markerPrefix}-end`,
      element.strokeEnabled === false ? "none" : normalizeLineEnd(element.lineEnd),
      element.strokeColor || state.meta.foreground,
      markerSize,
    );
    svg.append(defs);

    shapeNode = document.createElementNS("http://www.w3.org/2000/svg", "line");
    shapeNode.setAttribute("x1", String(points.x1));
    shapeNode.setAttribute("y1", String(points.y1));
    shapeNode.setAttribute("x2", String(points.x2));
    shapeNode.setAttribute("y2", String(points.y2));
    shapeNode.setAttribute("fill", "none");
    const dashArray = getLineDashArray(element.lineStyle, strokeWidth);
    if (dashArray) {
      shapeNode.setAttribute("stroke-dasharray", dashArray);
    }
    if (startMarkerId) {
      shapeNode.setAttribute("marker-start", `url(#${startMarkerId})`);
    }
    if (endMarkerId) {
      shapeNode.setAttribute("marker-end", `url(#${endMarkerId})`);
    }
  } else if (kind === "circle") {
    const size = Math.max(1, Math.min(safeWidth, safeHeight));
    const radius = Math.max(0, size / 2);
    const centerX = width / 2;
    const centerY = height / 2;
    shapeNode = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    shapeNode.setAttribute("cx", String(centerX));
    shapeNode.setAttribute("cy", String(centerY));
    shapeNode.setAttribute("r", String(radius));
  } else if (kind === "square") {
    const size = Math.max(1, Math.min(safeWidth, safeHeight));
    const x = (width - size) / 2;
    const y = (height - size) / 2;
    shapeNode = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    shapeNode.setAttribute("x", String(x + inset));
    shapeNode.setAttribute("y", String(y + inset));
    shapeNode.setAttribute("width", String(Math.max(1, size)));
    shapeNode.setAttribute("height", String(Math.max(1, size)));
  } else if (kind === "triangle") {
    shapeNode = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    shapeNode.setAttribute(
      "points",
      [
        `${width / 2},${inset}`,
        `${width - inset},${height - inset}`,
        `${inset},${height - inset}`,
      ].join(" "),
    );
  } else {
    shapeNode = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    shapeNode.setAttribute("x", String(inset));
    shapeNode.setAttribute("y", String(inset));
    shapeNode.setAttribute("width", String(Math.max(1, safeWidth)));
    shapeNode.setAttribute("height", String(Math.max(1, safeHeight)));
  }

  if (kind !== "line") {
    shapeNode.setAttribute("fill", element.fillEnabled === false ? "none" : (element.fillColor || state.meta.accent));
  }
  shapeNode.setAttribute("stroke", element.strokeEnabled === false ? "none" : (element.strokeColor || state.meta.foreground));
  shapeNode.setAttribute("stroke-width", String(element.strokeEnabled === false ? 0 : strokeWidth));
  shapeNode.setAttribute("vector-effect", "non-scaling-stroke");
  shapeNode.setAttribute("stroke-linejoin", "round");
  shapeNode.setAttribute("stroke-linecap", "round");
  svg.append(shapeNode);
  box.append(svg);
  return box;
}

function getLinePoints(element, width, height, padding) {
  if (hasCustomLinePoints(element)) {
    return {
      x1: width * element.lineStartX / 100,
      y1: height * element.lineStartY / 100,
      x2: width * element.lineEndX / 100,
      y2: height * element.lineEndY / 100,
    };
  }

  const direction = normalizeLineDirection(element.lineDirection);
  if (direction === "vertical") {
    return { x1: width / 2, y1: padding, x2: width / 2, y2: height - padding };
  }

  if (direction === "diagonal-up") {
    return { x1: padding, y1: height - padding, x2: width - padding, y2: padding };
  }

  if (direction === "diagonal-down") {
    return { x1: padding, y1: padding, x2: width - padding, y2: height - padding };
  }

  return { x1: padding, y1: height / 2, x2: width - padding, y2: height / 2 };
}

function getAbsoluteLinePoints(element) {
  const width = Math.max(1, getElementWidth(element));
  const height = Math.max(1, getElementHeight(element));
  const strokeWidth = clampNumber(element.strokeWidth, 0, 64, 2);
  const points = getLinePoints(element, width, height, getLinePadding(width, height, strokeWidth));
  return {
    start: { x: element.x + points.x1, y: element.y + points.y1 },
    end: { x: element.x + points.x2, y: element.y + points.y2 },
  };
}

function setLineGeometry(element, start, end) {
  const padding = Math.max(16, clampNumber(element.strokeWidth, 0, 64, 2) * 2);
  const left = Math.max(0, Math.min(start.x, end.x) - padding);
  const top = Math.max(0, Math.min(start.y, end.y) - padding);
  const width = Math.max(40, Math.max(start.x, end.x) + padding - left);
  const height = Math.max(40, Math.max(start.y, end.y) + padding - top);

  element.x = Math.round(left);
  element.y = Math.round(top);
  element.width = Math.ceil(width);
  element.height = Math.ceil(height);
  element.lineStartX = (start.x - element.x) / element.width * 100;
  element.lineStartY = (start.y - element.y) / element.height * 100;
  element.lineEndX = (end.x - element.x) / element.width * 100;
  element.lineEndY = (end.y - element.y) / element.height * 100;
  element.lineDirection = "custom";
}

function hasCustomLinePoints(element) {
  return [element.lineStartX, element.lineStartY, element.lineEndX, element.lineEndY]
    .every((value) => Number.isFinite(value));
}

function ensureCustomLinePoints(element) {
  if (hasCustomLinePoints(element)) {
    return;
  }

  const width = Math.max(1, getElementWidth(element));
  const height = Math.max(1, getElementHeight(element));
  const strokeWidth = clampNumber(element.strokeWidth, 0, 64, 2);
  const padding = getLinePadding(width, height, strokeWidth);
  const points = getLinePoints(element, width, height, padding);
  element.lineStartX = clampFloat(points.x1 / width * 100, 0, 100, 0);
  element.lineStartY = clampFloat(points.y1 / height * 100, 0, 100, 50);
  element.lineEndX = clampFloat(points.x2 / width * 100, 0, 100, 100);
  element.lineEndY = clampFloat(points.y2 / height * 100, 0, 100, 50);
}

function clearCustomLinePoints(element) {
  element.lineStartX = null;
  element.lineStartY = null;
  element.lineEndX = null;
  element.lineEndY = null;
}

function getLineMarkerSize(strokeWidth) {
  return clampNumber(10 + strokeWidth * 2.4, 10, 54, 14);
}

function getLinePadding(width, height, strokeWidth) {
  return Math.min(
    Math.max(8, getLineMarkerSize(strokeWidth) / 2 + strokeWidth),
    Math.max(8, width / 3),
    Math.max(8, height / 3),
  );
}

function appendLineMarker(defs, id, kind, color, size) {
  if (kind === "none") {
    return "";
  }

  const marker = document.createElementNS("http://www.w3.org/2000/svg", "marker");
  marker.setAttribute("id", id);
  marker.setAttribute("markerWidth", String(size));
  marker.setAttribute("markerHeight", String(size));
  marker.setAttribute("refX", "3.5");
  marker.setAttribute("refY", "3.5");
  marker.setAttribute("orient", "auto-start-reverse");
  marker.setAttribute("markerUnits", "userSpaceOnUse");
  marker.setAttribute("viewBox", "0 0 7 7");

  let markerShape;
  if (kind === "arrow") {
    markerShape = document.createElementNS("http://www.w3.org/2000/svg", "path");
    markerShape.setAttribute("d", "M 0 0 L 7 3.5 L 0 7 Z");
  } else if (kind === "circle") {
    markerShape = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    markerShape.setAttribute("cx", "3.5");
    markerShape.setAttribute("cy", "3.5");
    markerShape.setAttribute("r", "2.6");
  } else {
    markerShape = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    markerShape.setAttribute("x", "1");
    markerShape.setAttribute("y", "1");
    markerShape.setAttribute("width", "5");
    markerShape.setAttribute("height", "5");
  }

  markerShape.setAttribute("fill", color);
  marker.append(markerShape);
  defs.append(marker);
  return id;
}

function getLineDashArray(value, strokeWidth) {
  const style = normalizeLineStyle(value);
  if (style === "dashed") {
    return `${Math.max(6, strokeWidth * 4)} ${Math.max(4, strokeWidth * 2.5)}`;
  }
  if (style === "dotted") {
    return `${Math.max(1, strokeWidth * 0.5)} ${Math.max(4, strokeWidth * 2.5)}`;
  }
  return "";
}

function renderGalleryBox(element) {
  const box = document.createElement("div");
  box.className = "canvas-gallery";

  const frame = document.createElement("div");
  frame.className = "canvas-gallery-frame";
  frame.dataset.galleryDrop = "true";
  frame.style.setProperty("--gallery-columns", String(clampNumber(element.columns, 1, 6, 3)));
  frame.style.setProperty("--gallery-gap", `${clampNumber(element.gap, 0, 64, 12)}px`);

  const items = Array.isArray(element.items) ? element.items : [];
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "canvas-gallery-empty";
    empty.textContent = "Depose des images ici";
    frame.append(empty);
  } else {
    items.forEach((item, index) => {
      const figure = document.createElement("figure");
      figure.className = "canvas-gallery-item";
      figure.dataset.galleryIndex = String(index);

      const image = document.createElement("img");
      image.src = item.src || "";
      image.alt = item.alt || "";
      image.draggable = false;
      if (!normalizeHyperlink(element.linkUrl)) {
        bindImageOverviewTrigger(image, item.src || "", item.alt || "", {
          galleryElementId: element.id,
          galleryIndex: index,
        });
      }
      figure.append(image);

      frame.append(figure);
    });
  }

  box.append(frame);

  if (element.caption) {
    const caption = document.createElement("div");
    caption.className = "canvas-caption";
    caption.style.setProperty("--font-size", "10px");
    caption.textContent = element.caption;
    box.append(caption);
  }

  return box;
}

function renderVideoBox(element) {
  const box = document.createElement("div");
  box.className = "canvas-video";
  const frame = document.createElement("div");
  frame.className = "canvas-media-frame";
  frame.draggable = false;

  const sourceData = resolveVideoSourceData(element.src || "");
  if (sourceData.type === "iframe") {
    const iframe = document.createElement("iframe");
    iframe.src = sourceData.src;
    iframe.loading = "lazy";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.title = element.name || "Video";
    frame.append(iframe);
  } else {
    const video = document.createElement("video");
    video.src = sourceData.src;
    video.controls = element.controls !== false;
    video.muted = Boolean(element.muted);
    video.loop = Boolean(element.loop);
    video.autoplay = Boolean(element.autoplay);
    video.playsInline = true;
    video.draggable = false;
    if (element.playOnView) {
      video.dataset.playOnView = "true";
    }
    frame.append(video);
  }
  box.append(frame);

  if (element.caption) {
    const caption = document.createElement("div");
    caption.className = "canvas-caption";
    caption.style.setProperty("--font-size", "10px");
    caption.textContent = element.caption;
    box.append(caption);
  }

  return box;
}

function renderAudioBox(element) {
  const box = document.createElement("div");
  box.className = "canvas-audio";
  const frame = document.createElement("div");
  frame.className = "canvas-media-frame";
  frame.draggable = false;
  const audio = document.createElement("audio");
  audio.src = element.src || "";
  audio.controls = element.controls !== false;
  audio.muted = Boolean(element.muted);
  audio.loop = Boolean(element.loop);
  audio.autoplay = Boolean(element.autoplay);
  audio.draggable = false;
  frame.append(audio);
  box.append(frame);

  if (element.caption) {
    const caption = document.createElement("div");
    caption.className = "canvas-caption";
    caption.style.setProperty("--font-size", "10px");
    caption.textContent = element.caption;
    box.append(caption);
  }

  return box;
}

function renderEmbedBox(element, data, isPdf) {
  const box = document.createElement("div");
  box.className = "canvas-embed";
  const frame = document.createElement("div");
  frame.className = "canvas-embed-frame";

  box.classList.toggle("canvas-embed--pdf", isPdf);
  box.append(frame);
  if (data.type === "iframe") {
    const iframe = document.createElement("iframe");
    iframe.src = isPdf && !data.src.includes("#") ? `${data.src}#view=Fit` : data.src;
    iframe.loading = "lazy";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.title = element.name || "Embed";
    frame.append(iframe);
    if (isPdf && mode !== "notes") {
      box.append(createPdfControls(element, data.src, iframe));
    }
  } else {
    const fallback = document.createElement("div");
    fallback.className = "canvas-embed-note";
    fallback.textContent =
      "Ce contenu n accepte pas l integration directe. Utilise une URL d embed ou un vrai code iframe.";
    frame.append(fallback);
  }

  if (element.caption) {
    const caption = document.createElement("div");
    caption.className = "canvas-caption";
    caption.style.setProperty("--font-size", "10px");
    caption.textContent = element.caption;
    box.append(caption);
  }

  if (isPdf && mode === "editor") {
    box.append(createVideoEditorGrabFrame());
  }

  return box;
}

function createPdfControls(element, source, iframe) {
  const url = new URL(iframe.src, window.location.href);
  const params = new URLSearchParams(url.hash.slice(1));
  const initialPage = Math.max(1, Number.parseInt(params.get("page"), 10) || 1);
  const remembered = pdfNavigation.get(element.id);
  let page = remembered?.source === source ? remembered.page : initialPage;
  const controls = document.createElement("div");
  controls.className = "canvas-pdf-controls";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", "Navigation dans le PDF");
  const previous = createActionButton("‹", () => goToPage(page - 1));
  previous.setAttribute("aria-label", "Page précédente");
  const next = createActionButton("›", () => goToPage(page + 1));
  next.setAttribute("aria-label", "Page suivante");
  const label = document.createElement("label");
  label.textContent = "Page";
  const field = document.createElement("input");
  field.type = "number";
  field.min = "1";
  field.step = "1";
  field.value = String(page);
  field.setAttribute("aria-label", "Aller à la page du PDF");
  field.addEventListener("change", () => goToPage(Number(field.value)));
  label.append(field);
  previous.disabled = page <= 1;
  controls.append(previous, label, next);

  const link = mode === "presentation" ? normalizeHyperlink(element.linkUrl) : "";
  if (link) {
    const anchor = document.createElement("a");
    anchor.href = link;
    anchor.textContent = "Ouvrir le lien";
    if (element.linkNewTab !== false) {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    }
    controls.append(anchor);
  }
  function pageUrl(n) {
    params.delete("nameddest");
    params.set("page", String(n));
    if (!params.has("zoom") && !params.has("view")) params.set("view", "Fit");
    url.hash = params.toString();
    return url.href;
  }
  if (remembered?.source === source) iframe.src = pageUrl(page);
  function goToPage(requested) {
    const nextPage = Number.isSafeInteger(requested) && requested >= 1 ? requested : page;
    field.value = String(nextPage);
    if (nextPage === page) return;
    page = nextPage;
    previous.disabled = page <= 1;
    pdfNavigation.set(element.id, { source, page });
    // Recreate the native viewer so the opening page is applied on load.
    const replacement = iframe.cloneNode(false);
    replacement.src = pageUrl(page);
    iframe.replaceWith(replacement);
    iframe = replacement;
  }
  return controls;
}

function resolveFileSource(source) {
  const value = String(source || "").trim();
  if (!value || /^[?#]/.test(value)) return null;
  try {
    const url = new URL(value, window.location.href);
    const localFile = url.protocol === "file:" && window.location.protocol === "file:" && !/^[a-z][a-z\d+.-]*:|^[/\\]/i.test(value);
    if (!localFile && !["http:", "https:"].includes(url.protocol)) return null;
    return { href: url.href, downloadable: localFile || url.origin === window.location.origin };
  } catch {
    return null;
  }
}

function renderFileBox(element) {
  const source = resolveFileSource(element.src);
  const interactive = mode === "presentation" && source;
  const box = document.createElement(interactive ? "a" : "div");
  box.className = "canvas-file";
  const fileName = getSourceDisplayName(element.src);
  const label = element.fileLabel?.trim() || fileName || "Fichier à télécharger";
  const name = document.createElement("strong");
  name.textContent = label;
  const detail = document.createElement("span");
  detail.textContent = !source
    ? "Aucun fichier associé"
    : `${source.downloadable ? "Télécharger" : "Ouvrir le fichier"}${fileName && fileName !== label ? ` · ${fileName}` : ""}`;
  box.append(name, detail);
  if (interactive) {
    box.href = source.href;
    if (source.downloadable) {
      box.download = fileName;
    } else {
      box.target = "_blank";
      box.rel = "noopener noreferrer";
    }
  }
  if (source && mode !== "notes" && /\.stl$/i.test(fileName)) {
    const row = document.createElement("div");
    row.className = "canvas-file-row";
    const preview = createActionButton("Aperçu 3D", () => openStlViewer(source.href, label));
    preview.dataset.stlPreview = "true";
    row.append(box, preview);
    return row;
  }
  return box;
}

async function openStlViewer(url, title) {
  const dialog = document.createElement("dialog");
  dialog.className = "stl-viewer";
  dialog.setAttribute("aria-label", title);
  const header = document.createElement("header");
  const heading = document.createElement("strong");
  heading.textContent = title;
  const close = createActionButton("Fermer", () => dialog.close());
  header.append(heading, close);
  const canvas = document.createElement("canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", "Modèle 3D : flèches pour pivoter, plus et moins pour zoomer");
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  status.textContent = "Chargement du modèle…";
  const tools = document.createElement("footer");
  let viewer;
  const minus = createActionButton("−", () => viewer?.zoom(1 / 1.2));
  minus.setAttribute("aria-label", "Réduire le zoom du modèle");
  const plus = createActionButton("+", () => viewer?.zoom(1.2));
  plus.setAttribute("aria-label", "Agrandir le modèle");
  const reset = createActionButton("Réinitialiser la vue", () => viewer?.reset());
  const buttons = [minus, plus, reset];
  buttons.forEach((button) => { button.disabled = true; });
  tools.append(...buttons);
  dialog.append(header, canvas, tools, status);
  document.body.append(dialog);
  const request = new AbortController();
  dialog.addEventListener("close", () => {
    request.abort();
    viewer?.dispose();
    dialog.remove();
  }, { once: true });
  dialog.showModal();
  try {
    const limit = 40 * 1024 * 1024;
    const response = await fetch(url, { signal: request.signal });
    if (!response.ok) throw Error("Impossible de charger le fichier STL.");
    if (Number(response.headers.get("Content-Length")) > limit) throw Error("Modèle trop volumineux pour l’aperçu (40 Mo maximum).");
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > limit) throw Error("Modèle trop volumineux pour l’aperçu (40 Mo maximum).");
    if (request.signal.aborted) return;
    const mesh = parseStlMesh(buffer);
    viewer = createStlViewer(canvas, mesh);
    buttons.forEach((button) => { button.disabled = false; });
    status.textContent = "Glisse pour pivoter. Molette ou +/− pour zoomer.";
  } catch (error) {
    if (request.signal.aborted) return;
    status.textContent = error instanceof TypeError
      ? "Aperçu indisponible. Ouvre la présentation via le serveur et vérifie l’accès au fichier."
      : error.message || "Aperçu STL indisponible.";
  }
}

function parseStlMesh(buffer) {
  const bytes = new DataView(buffer);
  const facets = bytes.byteLength >= 84 ? bytes.getUint32(80, true) : 0;
  const binary = facets > 0 && 84 + facets * 50 === bytes.byteLength;
  const limit = 600000;
  let positions;
  if (binary) {
    if (facets > limit) throw Error("Modèle trop détaillé pour l’aperçu.");
    positions = new Float32Array(facets * 9);
    for (let f = 0; f < facets; f += 1) {
      const offset = 96 + f * 50;
      for (let k = 0; k < 9; k += 1) positions[f * 9 + k] = bytes.getFloat32(offset + k * 4, true);
    }
  } else {
    const ascii = new TextDecoder().decode(buffer);
    if (!/^\s*solid(?:\s|$)/i.test(ascii)) throw Error("Format STL non reconnu.");
    const pattern = /^\s*vertex[ \t]+([^\s]+)[ \t]+([^\s]+)[ \t]+([^\s]+)/gim;
    let count = 0;
    for (const _ of ascii.matchAll(pattern)) {
      count += 1;
      if (count > limit * 3) throw Error("Modèle trop détaillé pour l’aperçu.");
    }
    if (!count || count % 3) throw Error("Le STL ne contient pas de maillage valide.");
    positions = new Float32Array(count * 3);
    let offset = 0;
    for (const match of ascii.matchAll(pattern)) {
      positions[offset++] = Number(match[1]);
      positions[offset++] = Number(match[2]);
      positions[offset++] = Number(match[3]);
    }
  }
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  positions.forEach((value, index) => {
    if (!Number.isFinite(value)) throw Error("Le STL contient des coordonnées invalides.");
    const axis = index % 3;
    low[axis] = Math.min(low[axis], value);
    high[axis] = Math.max(high[axis], value);
  });
  const extent = Math.max(...high.map((value, axis) => value - low[axis]));
  if (extent <= 0) throw Error("Le STL ne contient pas de volume visible.");
  const center = high.map((value, axis) => (value + low[axis]) / 2);
  for (let i = 0; i < positions.length; i += 1) positions[i] = (positions[i] - center[i % 3]) / extent;
  const mesh = new Float32Array(positions.length * 2);
  for (let i = 0; i < positions.length; i += 9) {
    const ux = positions[i+3] - positions[i], uy = positions[i+4] - positions[i+1], uz = positions[i+5] - positions[i+2];
    const vx = positions[i+6] - positions[i], vy = positions[i+7] - positions[i+1], vz = positions[i+8] - positions[i+2];
    const nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx;
    const length = Math.hypot(nx, ny, nz) || 1;
    for (let j = i; j < i + 9; j += 3) {
      const base = j * 2;
      mesh[base] = positions[j];
      mesh[base+1] = positions[j+1];
      mesh[base+2] = positions[j+2];
      mesh[base+3] = nx / length;
      mesh[base+4] = ny / length;
      mesh[base+5] = nz / length;
    }
  }
  return mesh;
}

function createStlViewer(canvas, mesh) {
  const gl = canvas.getContext("webgl", { antialias: true });
  if (!gl) throw Error("La 3D n’est pas disponible dans ce navigateur (WebGL).");
  const program = gl.createProgram();
  const shader = (type, source) => {
    const code = gl.createShader(type);
    gl.shaderSource(code, source);
    gl.compileShader(code);
    gl.attachShader(program, code);
    gl.deleteShader(code);
  };
  shader(gl.VERTEX_SHADER, `
    attribute vec3 position, normal;
    uniform vec2 angle, scale;
    varying vec3 facing;
    vec3 rotate(vec3 p) {
      float cy=cos(angle.x), sy=sin(angle.x);
      float cx=cos(angle.y), sx=sin(angle.y);
      vec3 q=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);
      return vec3(q.x,cx*q.y-sx*q.z,sx*q.y+cx*q.z);
    }
    void main() {
      vec3 p=rotate(position);
      facing=rotate(normal);
      gl_Position=vec4(p.xy*scale,-p.z,1.0);
    }`);
  shader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec3 facing;
    void main() {
      vec3 n=gl_FrontFacing ? facing : -facing;
      float light=0.35+0.65*max(0.0,dot(n,normalize(vec3(-0.4,0.7,1.0))));
      gl_FragColor=vec4(vec3(1.0,0.69,0.44)*light,1.0);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    throw Error("Impossible de démarrer la visionneuse 3D.");
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  for (const [name, offset] of [["position", 0], ["normal", 12]]) {
    const index = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, 3, gl.FLOAT, false, 24, offset);
  }
  const angleUniform = gl.getUniformLocation(program, "angle");
  const scaleUniform = gl.getUniformLocation(program, "scale");
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.055, 0.055, 0.06, 1);
  let yaw = 0.6, pitch = -0.5, factor = 1, pointer = null, frame = 0;
  function draw() {
    frame = 0;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(canvas.clientWidth * density));
    const height = Math.max(1, Math.round(canvas.clientHeight * density));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(angleUniform, yaw, pitch);
    gl.uniform2f(scaleUniform, 1.04 * factor * Math.min(1, height / width), 1.04 * factor * Math.min(1, width / height));
    gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 6);
  }
  const redraw = () => { if (!frame) frame = requestAnimationFrame(draw); };
  const zoom = (value) => { factor = Math.max(0.25, Math.min(8, factor * value)); redraw(); };
  const reset = () => { yaw = 0.6; pitch = -0.5; factor = 1; redraw(); };
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || pointer) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== pointer?.id) return;
    yaw += (event.clientX - pointer.x) * 0.01;
    pitch += (event.clientY - pointer.y) * 0.01;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    redraw();
  });
  canvas.addEventListener("lostpointercapture", () => { pointer = null; });
  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    zoom(Math.exp(-Math.sign(event.deltaY) * 0.12));
  }, { passive: false });
  canvas.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") yaw -= 0.15;
    else if (event.key === "ArrowRight") yaw += 0.15;
    else if (event.key === "ArrowUp") pitch -= 0.15;
    else if (event.key === "ArrowDown") pitch += 0.15;
    else if (event.key === "+" || event.key === "=") zoom(1.2);
    else if (event.key === "-") zoom(1 / 1.2);
    else return;
    event.preventDefault();
    redraw();
  });
  const observer = new ResizeObserver(redraw);
  observer.observe(canvas);
  redraw();
  return { zoom, reset, dispose() {
    observer.disconnect();
    if (frame) cancelAnimationFrame(frame);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  } };
}

function renderMediaLibrary() {
  if (!elements.mediaLibrary) {
    return;
  }

  mediaThumbnailObserver?.disconnect();
  mediaThumbnailObserver = null;
  elements.mediaLibrary.innerHTML = "";
  elements.mediaLibrary.dataset.view = mediaLibraryView;
  elements.mediaLibrary.style.setProperty("--media-grid-columns", String(getResponsiveMediaGridColumns()));
  syncMediaViewButtons();

  if (!mediaLibrary.length) {
    const note = document.createElement("p");
    note.className = "status-text";
    note.textContent = `Aucun media detecte dans ${mediaLibrarySource}.`;
    elements.mediaLibrary.append(note);
    return;
  }

  getSortedMediaLibrary().forEach((item) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "media-card";
    if (mediaLibraryView === "grid") {
      card.classList.add("media-card--grid");
    }
    card.draggable = true;
    const meta = mediaLibraryView === "grid"
      ? `<span class="media-card__meta">${escapeHtml(item.type.toUpperCase())} • ${escapeHtml(item.path)} • ${formatBytes(item.size)}</span>`
      : "";
    card.innerHTML = `
      <span class="media-card__thumb">${buildMediaThumb(item)}</span>
      <span class="media-card__body">
        <span class="media-card__name" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</span>
        ${meta}
      </span>
    `;
    card.addEventListener("click", () => insertMediaItem(item));
    card.addEventListener("dragstart", (event) => {
      event.dataTransfer?.setData("application/json", JSON.stringify(item));
      event.dataTransfer.effectAllowed = "copy";
    });
    elements.mediaLibrary.append(card);
  });

  observeMediaThumbnails();
}

function observeMediaThumbnails() {
  const thumbnails = [...elements.mediaLibrary.querySelectorAll("[data-media-thumb-src]")];
  if (!thumbnails.length) {
    return;
  }

  if (!("IntersectionObserver" in window)) {
    thumbnails.forEach(loadMediaThumbnail);
    return;
  }

  mediaThumbnailObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        mediaThumbnailObserver?.unobserve(entry.target);
        loadMediaThumbnail(entry.target);
      });
    },
    {
      root: elements.sidebar || null,
      rootMargin: "320px 0px",
      threshold: 0.01,
    },
  );

  thumbnails.forEach((thumbnail) => mediaThumbnailObserver.observe(thumbnail));
}

function loadMediaThumbnail(thumbnail) {
  const src = thumbnail.dataset.mediaThumbSrc;
  if (!src || thumbnail.dataset.mediaThumbLoaded === "true") {
    return;
  }

  thumbnail.dataset.mediaThumbLoaded = "true";
  const frame = thumbnail.closest(".media-card__thumb");
  frame?.classList.add("is-loading");

  let timeoutId = window.setTimeout(() => {
    markMediaThumbnailUnavailable(thumbnail);
  }, 20000);

  const finish = () => {
    window.clearTimeout(timeoutId);
    frame?.classList.remove("is-loading");
  };

  thumbnail.addEventListener("load", finish, { once: true });
  thumbnail.addEventListener(
    "error",
    () => {
      finish();
      markMediaThumbnailUnavailable(thumbnail);
    },
    { once: true },
  );

  thumbnail.src = src;
  if (thumbnail instanceof HTMLVideoElement) {
    thumbnail.load();
  }
}

function markMediaThumbnailUnavailable(thumbnail) {
  const frame = thumbnail.closest(".media-card__thumb");
  if (!frame || frame.classList.contains("has-load-error")) {
    return;
  }

  frame.classList.remove("is-loading");
  frame.classList.add("has-load-error");
  thumbnail.removeAttribute("src");
  thumbnail.remove();

  const message = document.createElement("span");
  message.className = "media-card__thumb-error";
  message.textContent = "Apercu indisponible";
  frame.append(message);
}

function loadMediaLibraryView() {
  const saved = localStorage.getItem(MEDIA_VIEW_KEY);
  return saved === "grid" ? "grid" : "list";
}

function loadMediaLibrarySort() {
  const saved = localStorage.getItem(MEDIA_SORT_KEY);
  return ["name-asc", "name-desc", "added-desc", "added-asc"].includes(saved)
    ? saved
    : "name-asc";
}

function setMediaLibraryView(nextView) {
  mediaLibraryView = nextView === "grid" ? "grid" : "list";
  localStorage.setItem(MEDIA_VIEW_KEY, mediaLibraryView);
  renderMediaLibrary();
}

function setMediaLibrarySort(nextSort) {
  mediaLibrarySort = ["name-asc", "name-desc", "added-desc", "added-asc"].includes(nextSort)
    ? nextSort
    : "name-asc";
  localStorage.setItem(MEDIA_SORT_KEY, mediaLibrarySort);
  renderMediaLibrary();
}

function getSortedMediaLibrary() {
  const items = mediaLibrary.slice();
  const compareNames = (a, b) => String(a.name || "").localeCompare(String(b.name || ""), "fr", {
    sensitivity: "base",
    numeric: true,
  });

  if (mediaLibrarySort === "name-desc") {
    return items.sort((a, b) => compareNames(b, a));
  }

  if (mediaLibrarySort === "added-desc" || mediaLibrarySort === "added-asc") {
    const direction = mediaLibrarySort === "added-desc" ? -1 : 1;
    return items.sort((a, b) => {
      const dateDifference = ((Number(a.addedAt) || Number(a.modifiedAt) || 0) -
        (Number(b.addedAt) || Number(b.modifiedAt) || 0)) * direction;
      return dateDifference || compareNames(a, b);
    });
  }

  return items.sort(compareNames);
}

function syncMediaViewButtons() {
  const isList = mediaLibraryView === "list";
  elements.mediaViewList?.classList.toggle("is-active", isList);
  elements.mediaViewGrid?.classList.toggle("is-active", !isList);
  if (elements.mediaSort) {
    elements.mediaSort.value = mediaLibrarySort;
  }
}

function getResponsiveMediaGridColumns() {
  const width = elements.mediaLibrary?.clientWidth || 0;
  if (width >= 560) {
    return 4;
  }
  if (width >= 400) {
    return 3;
  }
  return 2;
}

function renderLayersList() {
  elements.layersList.innerHTML = "";

  state.elements
    .slice()
    .sort((a, b) => b.z - a.z)
    .forEach((element) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "layer-item";
      if (isElementSelected(element.id)) {
        button.classList.add("is-active");
      }
      button.innerHTML = `<span class="layer-item__name">${escapeHtml(element.name)}</span><span class="layer-item__meta">${element.type} • x ${element.x} • y ${element.y}</span>`;
      button.addEventListener("click", (event) => {
        if (event.shiftKey) {
          toggleSelection(element.id);
        } else {
          selectElementOrGroup(element.id);
        }
        editingElementId = null;
        renderSelectionPanel();
        renderLayersList();
        renderScene();
      });
      elements.layersList.append(button);
    });
}

function renderSelectionPanel() {
  const selectedElements = getSelectedElements();
  const element = getSelectedElement();
  elements.selectionPanel.innerHTML = "";

  if (!selectedElements.length || !element) {
    elements.selectionPanel.classList.add("is-hidden");
    elements.selectionEmpty.classList.remove("is-hidden");
    return;
  }

  elements.selectionPanel.classList.remove("is-hidden");
  elements.selectionEmpty.classList.add("is-hidden");

  if (selectedElements.length > 1) {
    const note = document.createElement("p");
    note.className = "status-text";
    note.textContent = `${selectedElements.length} blocs selectionnes. Shift + clic ajoute ou retire un bloc, puis glisse un bloc selectionne pour deplacer le groupe.`;
    elements.selectionPanel.append(
      createSelectionSection("position", [
        note,
        createMultiAlignmentActions(getOrderedSelectedElements()),
        elements.bringForward.parentElement,
      ]),
    );
    wireSelectionSectionMenu();
    return;
  }

  const informationNodes = [
    createTextField("Nom interne", element.name || "", (value) => {
      element.name = value;
      renderLayersList();
      renderScene();
      persistState();
    }),
  ];
  const positionNodes = [
    createNumberField("Position X", element.x, (value) => {
      element.x = value;
      renderScene();
      persistState();
    }, "selection-x", 0, Number.POSITIVE_INFINITY),
    createNumberField("Position Y", element.y, (value) => {
      element.y = value;
      renderScene();
      persistState();
    }, "selection-y", 0, Number.POSITIVE_INFINITY),
    createNumberField("Largeur", element.width || 320, (value) => {
      element.width = value;
      renderScene();
      persistState();
    }, "selection-width"),
  ];

  if (!TEXT_TYPES.has(element.type)) {
    positionNodes.push(
      createNumberField("Hauteur", element.height || 320, (value) => {
        element.height = value;
        renderScene();
        persistState();
      }, "selection-height"),
    );
  }

  positionNodes.push(createAlignmentActions(element), elements.bringForward.parentElement);
  elements.selectionPanel.append(createSelectionSection("position", positionNodes));

  let typographyNodes;
  if (TEXT_TYPES.has(element.type)) {
    informationNodes.push(
      createTextareaField("Contenu", element.content || "", (value) => {
        element.content = value;
        renderScene();
        persistState();
      }),
    );
    typographyNodes = [
      createSelectField(
        "Police",
        normalizeTextFontFamily(element.fontFamily),
        TEXT_FONT_OPTIONS,
        (value) => {
          const previousFont = normalizeTextFontFamily(element.fontFamily);
          const previousDefault = defaultLetterSpacingFor(element.type, previousFont);
          const currentSpacing = normalizeLetterSpacing(element.letterSpacing, element.type, previousFont);
          const usesPreviousDefault =
            element.letterSpacing === undefined || Math.abs(currentSpacing - previousDefault) < 0.001;
          element.fontFamily = normalizeTextFontFamily(value);
          if (usesPreviousDefault) {
            element.letterSpacing = defaultLetterSpacingFor(element.type, element.fontFamily);
          }
          renderScene();
          persistState();
        },
      ),
      createSelectField(
        "Casse",
        normalizeTextCase(element.textCase, defaultTextCaseFor(element.type)),
        TEXT_CASE_OPTIONS,
        (value) => {
          element.textCase = normalizeTextCase(value, defaultTextCaseFor(element.type));
          renderScene();
          persistState();
        },
      ),
      createNumberField("Taille du texte", element.fontSize || defaultFontSizeFor(element.type), (value) => {
        element.fontSize = value;
        renderScene();
        persistState();
      }),
      createFloatField(
        "Interlettrage (em)",
        normalizeLetterSpacing(element.letterSpacing, element.type, element.fontFamily),
        (value) => {
          element.letterSpacing = value;
          renderScene();
          persistState();
        },
        -0.2,
        0.5,
        0.01,
      ),
      createSelectField(
        "Alignement",
        normalizeTextAlign(element.textAlign, defaultTextAlignFor(element.type)),
        [
          { value: "left", label: "Gauche" },
          { value: "center", label: "Centre" },
          { value: "right", label: "Droite" },
          { value: "justify", label: "Justifie" },
        ],
        (value) => {
          element.textAlign = normalizeTextAlign(value, defaultTextAlignFor(element.type));
          renderScene();
          persistState();
        },
      ),
      createSelectField(
        "Interligne",
        String(clampFloat(element.lineHeight, 0.7, 3, defaultLineHeightFor(element.type))),
        [
          { value: "0.92", label: "0.92" },
          { value: "0.9", label: "0.90" },
          { value: "1", label: "1.00" },
          { value: "1.1", label: "1.10" },
          { value: "1.2", label: "1.20" },
          { value: "1.3", label: "1.30" },
          { value: "1.4", label: "1.40" },
          { value: "1.45", label: "1.45" },
          { value: "1.5", label: "1.50" },
          { value: "1.6", label: "1.60" },
          { value: "1.8", label: "1.80" },
          { value: "2", label: "2.00" },
        ],
        (value) => {
          element.lineHeight = clampFloat(value, 0.7, 3, defaultLineHeightFor(element.type));
          renderScene();
          persistState();
        },
      ),
      createColorField("Couleur", element.color || state.meta.foreground, (value) => {
        element.color = value;
        renderScene();
        persistState();
      }),
    ];
  }

  let cropNodes;
  let transformNodes;
  if (element.type === "image") {
    informationNodes.push(
      createTextField("Source image", element.src || "", (value) => {
        element.src = value;
        renderScene();
        persistState();
      }),
      createTextField("Texte alternatif", element.alt || "", (value) => {
        element.alt = value;
        persistState();
      }),
      createTextareaField("Legende", element.caption || "", (value) => {
        element.caption = value;
        renderScene();
        persistState();
      }),
    );

    cropNodes = [
      createCheckboxField("Activer le recadrage", Boolean(element.cropEnabled), (checked) => {
        element.cropEnabled = checked;
        renderScene();
        persistState();
      }),
      createNumberField("Zoom crop (%)", element.cropZoom || 100, (value) => {
        element.cropZoom = value;
        renderScene();
        persistState();
      }, "", 100, 400),
      createNumberField("Decalage horizontal", element.cropX || 0, (value) => {
        element.cropX = value;
        renderScene();
        persistState();
      }, "", -50, 50),
      createNumberField("Decalage vertical", element.cropY || 0, (value) => {
        element.cropY = value;
        renderScene();
        persistState();
      }, "", -50, 50),
    ];

    transformNodes = [
      createNumberField("Rotation (deg)", element.rotation || 0, (value) => {
        element.rotation = value;
        renderScene();
        persistState();
      }, "", -180, 180),
      createCheckboxField("Miroir horizontal", Boolean(element.mirrorX), (checked) => {
        element.mirrorX = checked;
        renderScene();
        persistState();
      }),
      createCheckboxField("Miroir vertical", Boolean(element.mirrorY), (checked) => {
        element.mirrorY = checked;
        renderScene();
        persistState();
      }),
      createNumberField("Opacite (%)", element.opacity ?? 100, (value) => {
        element.opacity = value;
        renderScene();
        persistState();
      }, "", 0, 100),
    ];

    const fitFrameButton = document.createElement("button");
    fitFrameButton.type = "button";
    fitFrameButton.className = "secondary";
    fitFrameButton.textContent = "Ajuster le cadre a l image";
    fitFrameButton.addEventListener("click", async () => {
      const didFit = await fitImageFrameToContent(element);
      if (!didFit) {
        return;
      }

      syncSelectionFields();
      renderScene();
      persistState();
      setStatus("Cadre de selection ajuste au ratio de l image.");
    });

    const resetCrop = document.createElement("button");
    resetCrop.type = "button";
    resetCrop.className = "secondary";
    resetCrop.textContent = "Reinitialiser le crop";
    resetCrop.addEventListener("click", () => {
      element.cropEnabled = false;
      element.cropZoom = 100;
      element.cropX = 0;
      element.cropY = 0;
      renderSelectionPanel();
      renderScene();
      persistState();
    });

    const transformRow = document.createElement("div");
    transformRow.className = "selection-action-row";

    const rotateLeftButton = document.createElement("button");
    rotateLeftButton.type = "button";
    rotateLeftButton.className = "secondary";
    rotateLeftButton.textContent = "-90 deg";
    rotateLeftButton.addEventListener("click", () => {
      element.rotation = clampNumber((element.rotation || 0) - 90, -180, 180, 0);
      renderSelectionPanel();
      renderScene();
      persistState();
    });

    const rotateRightButton = document.createElement("button");
    rotateRightButton.type = "button";
    rotateRightButton.className = "secondary";
    rotateRightButton.textContent = "+90 deg";
    rotateRightButton.addEventListener("click", () => {
      element.rotation = clampNumber((element.rotation || 0) + 90, -180, 180, 0);
      renderSelectionPanel();
      renderScene();
      persistState();
    });

    const resetTransformButton = document.createElement("button");
    resetTransformButton.type = "button";
    resetTransformButton.className = "secondary";
    resetTransformButton.textContent = "Reinit. rotation/miroir";
    resetTransformButton.addEventListener("click", () => {
      element.rotation = 0;
      element.mirrorX = false;
      element.mirrorY = false;
      renderSelectionPanel();
      renderScene();
      persistState();
    });

    transformRow.append(rotateLeftButton, rotateRightButton, resetTransformButton);
    cropNodes.push(fitFrameButton, resetCrop);
    transformNodes.push(transformRow);
  }

  if (element.type === "shape") {
    const isLine = normalizeShapeKind(element.shapeKind) === "line";
    const shapeFields = [
      createSelectField(
        "Forme",
        normalizeShapeKind(element.shapeKind),
        SHAPE_KIND_OPTIONS,
        (value) => {
          element.shapeKind = normalizeShapeKind(value);
          if (element.shapeKind === "square" || element.shapeKind === "circle") {
            const size = Math.max(40, Math.min(getElementWidth(element), getElementHeight(element)));
            element.width = size;
            element.height = size;
          } else if (element.shapeKind === "line") {
            element.fillEnabled = false;
            clearCustomLinePoints(element);
          }
          renderSelectionPanel();
          renderScene();
          persistState();
        },
      ),
    ];

    if (isLine) {
      shapeFields.push(
        createSelectField(
          "Orientation",
          normalizeLineDirection(element.lineDirection),
          LINE_DIRECTION_OPTIONS,
          (value) => {
            const direction = normalizeLineDirection(value);
            if (direction === "custom") {
              ensureCustomLinePoints(element);
            } else {
              clearCustomLinePoints(element);
            }
            element.lineDirection = direction;
            renderScene();
            persistState();
          },
        ),
        createSelectField(
          "Style du trait",
          normalizeLineStyle(element.lineStyle),
          LINE_STYLE_OPTIONS,
          (value) => {
            element.lineStyle = normalizeLineStyle(value);
            renderScene();
            persistState();
          },
        ),
        createSelectField(
          "Debut de ligne",
          normalizeLineEnd(element.lineStart),
          LINE_END_OPTIONS,
          (value) => {
            element.lineStart = normalizeLineEnd(value);
            renderScene();
            persistState();
          },
        ),
        createSelectField(
          "Fin de ligne",
          normalizeLineEnd(element.lineEnd),
          LINE_END_OPTIONS,
          (value) => {
            element.lineEnd = normalizeLineEnd(value);
            renderScene();
            persistState();
          },
        ),
      );
    }

    shapeFields.push(
      createNumberField("Contour (px)", element.strokeWidth ?? 2, (value) => {
        element.strokeWidth = value;
        renderScene();
        persistState();
      }, "", 0, 64),
      createCheckboxField("Sans contour", element.strokeEnabled === false, (checked) => {
        element.strokeEnabled = !checked;
        renderScene();
        persistState();
      }),
      createColorField("Couleur contour", element.strokeColor || state.meta.foreground, (value) => {
        element.strokeColor = value;
        renderScene();
        persistState();
      }),
    );

    if (!isLine) {
      shapeFields.push(
        createCheckboxField("Sans fond", element.fillEnabled === false, (checked) => {
          element.fillEnabled = !checked;
          renderScene();
          persistState();
        }),
        createColorField("Couleur fond", element.fillColor || state.meta.accent, (value) => {
          element.fillColor = value;
          renderScene();
          persistState();
        }),
      );
    }

    shapeFields.push(
      createNumberField("Opacite (%)", element.opacity ?? 100, (value) => {
        element.opacity = value;
        renderScene();
        persistState();
      }, "", 0, 100),
    );

    informationNodes.push(...shapeFields);
  }

  if (element.type === "gallery") {
    const galleryMeta = document.createElement("p");
    galleryMeta.className = "status-text";
    galleryMeta.textContent = `${Array.isArray(element.items) ? element.items.length : 0} image(s) dans la galerie. Fais glisser des images depuis la bibliotheque media.`;

    informationNodes.push(
      createNumberField("Colonnes", element.columns || 3, (value) => {
        element.columns = clampNumber(value, 1, 6, 3);
        renderScene();
        persistState();
      }),
      createNumberField("Espacement", element.gap || 12, (value) => {
        element.gap = clampNumber(value, 0, 64, 12);
        renderScene();
        persistState();
      }),
      createTextareaField("Legende", element.caption || "", (value) => {
        element.caption = value;
        renderScene();
        persistState();
      }),
      createGalleryItemsEditor(element),
      galleryMeta,
    );
  }

  if (element.type === "video") {
    informationNodes.push(
      createTextField("Source video ou lien", element.src || "", (value) => {
        element.src = value;
        renderScene();
        persistState();
      }),
      createTextareaField("Legende", element.caption || "", (value) => {
        element.caption = value;
        renderScene();
        persistState();
      }),
      createCheckboxField("Afficher les controles", element.controls !== false, (checked) => {
        element.controls = checked;
        renderScene();
        persistState();
      }),
      createCheckboxField("Muet", Boolean(element.muted), (checked) => {
        element.muted = checked;
        renderScene();
        persistState();
      }),
      createCheckboxField("Boucle", Boolean(element.loop), (checked) => {
        element.loop = checked;
        renderScene();
        persistState();
      }),
      createCheckboxField("Lecture a l apparition", Boolean(element.playOnView), (checked) => {
        element.playOnView = checked;
        renderScene();
        persistState();
      }),
    );
  }

  if (element.type === "audio") {
    informationNodes.push(
      createTextField("Source audio", element.src || "", (value) => {
        element.src = value;
        renderScene();
        persistState();
      }),
      createTextareaField("Legende", element.caption || "", (value) => {
        element.caption = value;
        renderScene();
        persistState();
      }),
      createCheckboxField("Afficher les controles", element.controls !== false, (checked) => {
        element.controls = checked;
        renderScene();
        persistState();
      }),
      createCheckboxField("Muet", Boolean(element.muted), (checked) => {
        element.muted = checked;
        renderScene();
        persistState();
      }),
      createCheckboxField("Boucle", Boolean(element.loop), (checked) => {
        element.loop = checked;
        renderScene();
        persistState();
      }),
    );
  }

  if (element.type === "embed") {
    informationNodes.push(
      createSelectField(
        "Mode d integration",
        element.embedMode || "url",
        [
          { value: "url", label: "URL" },
          { value: "iframe", label: "Code iframe" },
        ],
        (value) => {
          element.embedMode = value;
          renderSelectionPanel();
          renderScene();
          persistState();
        },
      ),
      createTextField("URL", element.url || "", (value) => {
        element.url = value;
        renderScene();
        persistState();
      }),
      createTextareaField("Code iframe", element.iframeCode || "", (value) => {
        element.iframeCode = value;
        renderScene();
        persistState();
      }),
      createTextareaField("Legende", element.caption || "", (value) => {
        element.caption = value;
        renderScene();
        persistState();
      }),
    );
  }

  if (element.type === "file") {
    const choices = mediaLibrary.map((item) => ({
      value: item.webPath || item.path,
      label: item.path || item.name,
    }));
    const currentSource = element.src || "";
    if (currentSource && !choices.some((item) => item.value === currentSource)) {
      choices.unshift({ value: currentSource, label: getSourceDisplayName(currentSource) || currentSource });
    }
    informationNodes.push(
      createSelectField("Fichier dans la bibliothèque", currentSource, [
        { value: "", label: "Choisir un fichier…" },
        ...choices,
      ], (value) => {
        element.src = value;
        renderSelectionPanel();
        renderScene();
        persistState();
      }),
      createTextField("Chemin ou adresse du fichier", currentSource, (value) => {
        element.src = value.trim();
        renderScene();
        persistState();
      }),
      createTextField("Libellé affiché", element.fileLabel || "", (value) => {
        element.fileLabel = value;
        renderScene();
        persistState();
      }),
    );
  }

  elements.selectionPanel.append(createSelectionSection("information", informationNodes));
  if (typographyNodes) {
    elements.selectionPanel.append(createSelectionSection("typography", typographyNodes));
  }
  if (cropNodes) {
    elements.selectionPanel.append(createSelectionSection("crop", cropNodes));
  }
  if (transformNodes) {
    elements.selectionPanel.append(createSelectionSection("transform", transformNodes));
  }

  const linkHint = document.createElement("p");
  linkHint.className = "status-text";
  linkHint.textContent = "Le bloc sera cliquable uniquement dans la presentation.";
  if (element.type !== "file") elements.selectionPanel.append(createSelectionSection("link", [
    createTextField("Adresse du lien", element.linkUrl || "", (value) => {
      element.linkUrl = value.trim();
      renderScene();
      persistState();
    }),
    createCheckboxField("Ouvrir dans un nouvel onglet", element.linkNewTab !== false, (checked) => {
      element.linkNewTab = checked;
      persistState();
    }),
    linkHint,
  ]));

  elements.selectionPanel.append(createSelectionSection("notes", [
    createTextareaField("Notes de présentation", element.notes || "", (value) => {
      element.notes = normalizeEditableText(value);
      persistState();
    }, "selection-notes"),
  ]));
  wireSelectionSectionMenu();
}

function createSelectionSection(key, contentNodes) {
  const section = document.createElement("section");
  section.className = "selection-subsection";
  section.id = `selection-section-${key}`;
  section.dataset.selectionSection = key;
  section.hidden = true;
  const heading = document.createElement("h3");
  heading.textContent = selectionSections[key][0];

  const body = document.createElement("div");
  body.className = "sidebar-section-body selection-subsection-body";
  contentNodes.filter(Boolean).forEach((node) => body.append(node));

  section.append(heading, body);
  return section;
}

function wireSelectionSectionMenu() {
  const menu = document.createElement("nav");
  menu.className = "sidebar-menu selection-section-menu";
  menu.setAttribute("aria-label", "Rubriques de la sélection");
  const items = [...elements.selectionPanel.children].map((panel) => {
    const key = panel.dataset.selectionSection;
    const [label, path] = selectionSections[key];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "secondary";
    button.setAttribute("aria-controls", panel.id);
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg><span>${label}</span>`;
    button.addEventListener("click", () => {
      activeSelectionSection = activeSelectionSection === key ? null : key;
      sync();
    });
    menu.append(button);
    return { key, button, panel };
  });
  function sync() {
    for (const { key, button, panel } of items) {
      const open = key === activeSelectionSection;
      button.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
    }
  }
  elements.selectionPanel.prepend(menu);
  sync();
}

function createGalleryItemsEditor(gallery) {
  const wrapper = document.createElement("div");
  wrapper.className = "gallery-items-editor";

  const heading = document.createElement("p");
  heading.className = "gallery-items-editor__heading";
  heading.textContent = "Images de la galerie";
  wrapper.append(heading);

  const items = Array.isArray(gallery.items) ? gallery.items : [];
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "status-text gallery-items-editor__empty";
    empty.textContent = "La galerie est vide.";
    wrapper.append(empty);
    return wrapper;
  }

  const list = document.createElement("div");
  list.className = "gallery-items-list";
  let draggedIndex = null;

  items.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "gallery-item-row";
    row.draggable = true;
    row.dataset.galleryItemIndex = String(index);
    row.title = "Faire glisser pour modifier l ordre";

    const thumbnail = document.createElement("img");
    thumbnail.className = "gallery-item-row__thumb";
    thumbnail.src = item.src || "";
    thumbnail.alt = "";
    thumbnail.draggable = false;

    const name = document.createElement("span");
    name.className = "gallery-item-row__name";
    name.textContent = getGalleryItemDisplayName(item, index);
    name.title = name.textContent;

    const actions = document.createElement("div");
    actions.className = "gallery-item-row__actions";

    const upButton = createGalleryItemAction("Monter", index === 0, () => {
      moveGalleryItem(gallery, index, index - 1);
    });
    const downButton = createGalleryItemAction("Descendre", index === items.length - 1, () => {
      moveGalleryItem(gallery, index, index + 1);
    });
    const deleteButton = createGalleryItemAction("Supprimer", false, () => {
      removeGalleryItem(gallery, index);
    });
    deleteButton.classList.add("gallery-item-row__delete");

    actions.append(upButton, downButton, deleteButton);
    row.append(thumbnail, name, actions);

    row.addEventListener("dragstart", (event) => {
      draggedIndex = index;
      row.classList.add("is-dragging");
      event.dataTransfer?.setData("text/plain", String(index));
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
      }
    });
    row.addEventListener("dragend", () => {
      draggedIndex = null;
      row.classList.remove("is-dragging");
      list.querySelectorAll(".is-drop-target").forEach((node) => node.classList.remove("is-drop-target"));
    });
    row.addEventListener("dragover", (event) => {
      if (!Number.isFinite(draggedIndex) || draggedIndex === index) {
        return;
      }
      event.preventDefault();
      row.classList.add("is-drop-target");
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "move";
      }
    });
    row.addEventListener("dragleave", () => row.classList.remove("is-drop-target"));
    row.addEventListener("drop", (event) => {
      event.preventDefault();
      event.stopPropagation();
      row.classList.remove("is-drop-target");
      if (Number.isFinite(draggedIndex)) {
        moveGalleryItem(gallery, draggedIndex, index);
      }
    });

    list.append(row);
  });

  wrapper.append(list);
  return wrapper;
}

function createGalleryItemAction(label, disabled, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "secondary";
  button.textContent = label;
  button.disabled = disabled;
  button.addEventListener("click", onClick);
  return button;
}

function moveGalleryItem(gallery, fromIndex, toIndex) {
  const items = Array.isArray(gallery.items) ? gallery.items.slice() : [];
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length
  ) {
    return;
  }

  const [movedItem] = items.splice(fromIndex, 1);
  items.splice(toIndex, 0, movedItem);
  gallery.items = items;
  setStatus(`${getGalleryItemDisplayName(movedItem, toIndex)} deplacee dans la galerie.`);
  renderEditor(true);
}

function removeGalleryItem(gallery, index) {
  const items = Array.isArray(gallery.items) ? gallery.items.slice() : [];
  if (index < 0 || index >= items.length) {
    return;
  }

  const [removedItem] = items.splice(index, 1);
  gallery.items = items;
  setStatus(`${getGalleryItemDisplayName(removedItem, index)} retiree de la galerie. Commande Z pour annuler.`);
  renderEditor(true);
}

function getGalleryItemDisplayName(item, index) {
  const explicitName = String(item?.name || item?.alt || "").trim();
  if (explicitName) {
    return explicitName;
  }

  const sourceName = String(item?.src || "").split(/[\\/]/).pop()?.split("?")[0] || "";
  return sourceName || `Image ${index + 1}`;
}

function createTextField(label, value, onChange, dataFieldId = "") {
  const wrapper = document.createElement("label");
  const title = document.createElement("span");
  title.textContent = label;
  const input = document.createElement("input");
  input.type = "text";
  input.value = value;
  if (dataFieldId) {
    input.dataset.fieldId = dataFieldId;
  }
  input.addEventListener("input", () => onChange(input.value));
  wrapper.append(title, input);
  return wrapper;
}

function createTextareaField(label, value, onChange, dataFieldId = "") {
  const wrapper = document.createElement("label");
  const title = document.createElement("span");
  title.textContent = label;
  const input = document.createElement("textarea");
  input.rows = Math.max(4, String(value || "").split("\n").length + 1);
  input.value = value;
  if (dataFieldId) {
    input.dataset.fieldId = dataFieldId;
  }
  input.addEventListener("input", () => {
    input.rows = Math.max(4, String(input.value || "").split("\n").length + 1);
    onChange(input.value);
  });
  wrapper.append(title, input);
  return wrapper;
}

function createNumberField(label, value, onChange, dataFieldId = "", min = 0, max = 30000) {
  const wrapper = document.createElement("label");
  const title = document.createElement("span");
  title.textContent = label;
  const input = document.createElement("input");
  input.type = "number";
  input.value = String(value);
  input.min = String(min);
  if (Number.isFinite(max)) {
    input.max = String(max);
  }
  if (dataFieldId) {
    input.dataset.fieldId = dataFieldId;
  }
  input.addEventListener("input", () => onChange(clampNumber(input.value, min, max, value)));
  wrapper.append(title, input);
  return wrapper;
}

function createFloatField(label, value, onChange, min, max, step = 0.01) {
  const wrapper = document.createElement("label");
  const title = document.createElement("span");
  title.textContent = label;
  const input = document.createElement("input");
  input.type = "number";
  input.value = String(value);
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.addEventListener("input", () => {
    onChange(clampFloat(input.value, min, max, value, 3));
  });
  wrapper.append(title, input);
  return wrapper;
}

function createColorField(label, value, onChange) {
  const wrapper = document.createElement("label");
  const title = document.createElement("span");
  title.textContent = label;
  const input = document.createElement("input");
  input.type = "color";
  input.value = value;
  input.addEventListener("input", () => onChange(input.value));
  wrapper.append(title, input);
  return wrapper;
}

function createCheckboxField(label, checked, onChange) {
  const wrapper = document.createElement("label");
  const title = document.createElement("span");
  title.textContent = label;
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = checked;
  input.addEventListener("change", () => onChange(input.checked));
  wrapper.append(title, input);
  return wrapper;
}

function createSelectField(label, value, options, onChange) {
  const wrapper = document.createElement("label");
  const title = document.createElement("span");
  title.textContent = label;
  const select = document.createElement("select");
  options.forEach((optionData) => {
    const option = document.createElement("option");
    option.value = optionData.value;
    option.textContent = optionData.label;
    option.selected = optionData.value === value;
    select.append(option);
  });
  select.addEventListener("change", () => onChange(select.value));
  wrapper.append(title, select);
  return wrapper;
}

function createAlignmentActions(element) {
  const wrapper = document.createElement("div");
  wrapper.className = "inline-actions selection-alignment-actions";

  const centerXButton = document.createElement("button");
  centerXButton.type = "button";
  centerXButton.className = "secondary";
  centerXButton.textContent = "Centrer H";
  centerXButton.addEventListener("click", () => {
    centerElementsInViewport([element], "x");
    renderScene();
    syncSelectionFields();
    persistState();
    setStatus("Bloc centre horizontalement dans la zone visible.");
  });

  const centerYButton = document.createElement("button");
  centerYButton.type = "button";
  centerYButton.className = "secondary";
  centerYButton.textContent = "Centrer V";
  centerYButton.addEventListener("click", () => {
    centerElementsInViewport([element], "y");
    renderScene();
    syncSelectionFields();
    persistState();
    setStatus("Bloc centre verticalement dans la zone visible.");
  });

  const centerPageButton = document.createElement("button");
  centerPageButton.type = "button";
  centerPageButton.className = "secondary";
  centerPageButton.textContent = "Centrer page";
  centerPageButton.addEventListener("click", () => {
    centerElementsInViewport([element], "both");
    renderScene();
    syncSelectionFields();
    persistState();
    setStatus("Bloc centre dans la zone visible.");
  });

  wrapper.append(centerXButton, centerYButton, centerPageButton);
  return wrapper;
}

function createMultiAlignmentActions(targetElements) {
  const wrapper = document.createElement("div");
  wrapper.className = "field-stack";

  const title = document.createElement("p");
  title.className = "status-text";
  title.textContent = "Aligner la selection";

  const alignReference = createSelectField(
    "Repere",
    multiSelectionAlignReference,
    [
      { value: "group", label: "Groupe" },
      { value: "first", label: "1er bloc selectionne" },
    ],
    (value) => {
      multiSelectionAlignReference = value === "first" ? "first" : "group";
      renderSelectionPanel();
    },
  );

  const rowOne = document.createElement("div");
  rowOne.className = "inline-actions selection-alignment-actions";
  rowOne.append(
    createActionButton("Haut", () => alignSelectedElements(getOrderedSelectedElements(), "top", multiSelectionAlignReference)),
    createActionButton("Bas", () => alignSelectedElements(getOrderedSelectedElements(), "bottom", multiSelectionAlignReference)),
    createActionButton("Gauche", () => alignSelectedElements(getOrderedSelectedElements(), "left", multiSelectionAlignReference)),
    createActionButton("Droite", () => alignSelectedElements(getOrderedSelectedElements(), "right", multiSelectionAlignReference)),
  );

  const rowTwo = document.createElement("div");
  rowTwo.className = "inline-actions selection-alignment-actions";
  rowTwo.append(
    createActionButton("Middle H", () => alignSelectedElements(getOrderedSelectedElements(), "middle-h", multiSelectionAlignReference)),
    createActionButton("Middle V", () => alignSelectedElements(getOrderedSelectedElements(), "middle-v", multiSelectionAlignReference)),
  );

  const rowThree = document.createElement("div");
  rowThree.className = "inline-actions selection-alignment-actions";
  rowThree.append(
    createActionButton("Distribuer H", () => distributeSelectedElements(getOrderedSelectedElements(), "x")),
    createActionButton("Distribuer V", () => distributeSelectedElements(getOrderedSelectedElements(), "y")),
  );

  const selectedGroupId = getSelectedSharedGroupId(targetElements);
  const rowFour = document.createElement("div");
  rowFour.className = "inline-actions selection-alignment-actions";
  rowFour.append(
    createActionButton("Grouper", () => groupSelectedElements(getOrderedSelectedElements())),
    createActionButton(selectedGroupId ? "Degrouper" : "Degrouper", () => ungroupSelectedElements(getOrderedSelectedElements())),
  );

  wrapper.append(title, alignReference, rowOne, rowTwo, rowThree, rowFour);
  return wrapper;
}

function createActionButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "secondary";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function updateStageScale() {
  const width = state.meta.pageWidth;
  const height = state.meta.pageHeight;

  elements.pageCanvas.style.width = `${width}px`;
  elements.pageCanvas.style.height = `${height}px`;
  elements.pageCanvas.style.background = state.meta.surface;
  elements.pageCanvas.style.transform = "none";

  const stageContainer =
    mode === "editor"
      ? elements.workspaceScroll
      : elements.pageStage?.parentElement;

  const containerWidth = stageContainer?.clientWidth || window.innerWidth;
  const padding = mode === "editor" && stageContainer ? getComputedStyle(stageContainer) : null;
  const availableWidth = padding
    ? Math.max(1, containerWidth - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight))
    : Math.max(320, containerWidth);

  const targetWidth =
    state.meta.responsiveMode === "reading"
      ? Math.min(availableWidth, clampNumber(state.meta.readingWidth, 900, 2400, 1440))
      : availableWidth;

  currentScale = targetWidth / width * (mode === "editor" ? editorZoom : 1);
  elements.pageCanvas.style.transform = `scale(${currentScale})`;
  elements.pageStage.style.width = `${Math.round(width * currentScale)}px`;
  elements.pageStage.style.height = `${Math.round(height * currentScale)}px`;
}

function getEditorViewport() {
  const scroll = elements.workspaceScroll;
  const rect = scroll.getBoundingClientRect();
  return { left: rect.left + scroll.clientLeft, top: rect.top + scroll.clientTop,
    width: scroll.clientWidth, height: scroll.clientHeight };
}

function getEditorPagePoint(clientX, clientY) {
  const page = elements.pageCanvas.getBoundingClientRect();
  return { x: (clientX - page.left) / currentScale, y: (clientY - page.top) / currentScale };
}

function scrollEditorPagePoint(point, clientX, clientY) {
  const current = getEditorPagePoint(clientX, clientY);
  elements.workspaceScroll.scrollLeft += (point.x - current.x) * currentScale;
  elements.workspaceScroll.scrollTop += (point.y - current.y) * currentScale;
}

function setEditorZoom(value, clientX, clientY) {
  const next = clampFloat(value, EDITOR_ZOOM_MIN, EDITOR_ZOOM_MAX, 1, 4);
  if (next === editorZoom) return;
  const viewport = getEditorViewport();
  const x = clientX ?? viewport.left + viewport.width / 2;
  const y = clientY ?? viewport.top + viewport.height / 2;
  const point = getEditorPagePoint(x, y);
  editorZoom = next;
  updateStageScale();
  scrollEditorPagePoint(point, x, y);
  updateEditorZoomUi();
  updateNavigatorViewport();
  syncMediaPlaybackInView();
}

function updateEditorZoomUi() {
  const scale = `${Math.round(currentScale * 100)}%`;
  elements.pageScaleLabel.textContent = `${scale} • ${state.meta.responsiveMode === "reading" ? "lecture" : "pleine largeur"}`;
  document.getElementById("navigator-scale").textContent = scale;
  document.getElementById("navigator-zoom-out").disabled = editorZoom <= EDITOR_ZOOM_MIN;
  document.getElementById("navigator-zoom-in").disabled = editorZoom >= EDITOR_ZOOM_MAX;
  document.getElementById("navigator-fit").disabled = editorZoom === 1;
}

function setNavigatorRect(rect, x, y, width, height) {
  Object.entries({ x, y, width, height }).forEach(([key, value]) => rect.setAttribute(key, value));
}

function getNavigatorViewBox(pageWidth, pageHeight, zoom, centerX, centerY) {
  const width = pageWidth / zoom;
  const height = pageHeight / zoom;
  const position = (center, size, limit) => size >= limit
    ? (limit - size) / 2
    : Math.max(0, Math.min(center - size / 2, limit - size));
  return [position(centerX, width, pageWidth), position(centerY, height, pageHeight), width, height];
}

function updateNavigatorViewport() {
  if (document.getElementById("editor-navigator").hidden) return;
  const viewport = getEditorViewport();
  const start = getEditorPagePoint(viewport.left, viewport.top);
  const end = getEditorPagePoint(viewport.left + viewport.width, viewport.top + viewport.height);
  if (!navigatorDragging) {
    const viewBox = getNavigatorViewBox(state.meta.pageWidth, state.meta.pageHeight, editorZoom,
      (start.x + end.x) / 2, (start.y + end.y) / 2);
    document.getElementById("navigator-map").setAttribute("viewBox", viewBox.join(" "));
  }
  const x = Math.max(0, Math.min(start.x, state.meta.pageWidth));
  const y = Math.max(0, Math.min(start.y, state.meta.pageHeight));
  setNavigatorRect(document.getElementById("navigator-viewport"), x, y,
    Math.max(0, Math.min(end.x, state.meta.pageWidth) - x),
    Math.max(0, Math.min(end.y, state.meta.pageHeight) - y));
}

function renderEditorNavigator() {
  if (document.getElementById("editor-navigator").hidden) return;
  const { pageWidth, pageHeight, surface } = state.meta;
  const paper = document.getElementById("navigator-paper");
  setNavigatorRect(paper, 0, 0, pageWidth, pageHeight);
  paper.setAttribute("fill", surface);
  const blocks = document.createDocumentFragment();
  for (const element of state.elements) {
    const width = Math.min(getElementWidth(element), pageWidth - element.x);
    const height = Math.min(getElementHeight(element), pageHeight - element.y);
    if (width <= 0 || height <= 0) continue;
    const block = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    setNavigatorRect(block, element.x, element.y, width, height);
    block.setAttribute("fill", isElementSelected(element.id) ? "#f08c46" : "#f7f0e1");
    block.setAttribute("opacity", TEXT_TYPES.has(element.type) ? "0.85" : "0.5");
    blocks.append(block);
  }
  document.getElementById("navigator-blocks").replaceChildren(blocks);
  updateNavigatorViewport();
}

function wireEditorNavigator() {
  const button = document.getElementById("toggle-navigator");
  const panel = document.getElementById("editor-navigator");
  const map = document.getElementById("navigator-map");
  const frame = document.getElementById("navigator-viewport");
  let drag = null;
  button.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    button.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) {
      renderEditorNavigator();
      panel.scrollIntoView({ block: "nearest" });
    }
  });
  document.getElementById("navigator-zoom-out").addEventListener("click", () => setEditorZoom(editorZoom / 1.25));
  document.getElementById("navigator-zoom-in").addEventListener("click", () => setEditorZoom(editorZoom * 1.25));
  document.getElementById("navigator-fit").addEventListener("click", () => setEditorZoom(1));
  elements.workspaceScroll.addEventListener("wheel", (event) => {
    if ((!event.ctrlKey && !event.metaKey) || !event.deltaY || dragState || resizeState || cropDragState || lineDrawState || lineEndpointDragState) return;
    event.preventDefault();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? elements.workspaceScroll.clientHeight : 1);
    setEditorZoom(editorZoom * Math.exp(-delta * 0.003), event.clientX, event.clientY);
  }, { passive: false });
  function getMapPoint(event) {
    const matrix = map.getScreenCTM();
    if (!matrix) return null;
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  }
  function pan(point, offset) {
    const viewport = getEditorViewport();
    scrollEditorPagePoint({ x: point.x - offset.x, y: point.y - offset.y },
      viewport.left + viewport.width / 2, viewport.top + viewport.height / 2);
  }
  map.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || drag) return;
    const point = getMapPoint(event);
    if (!point) return;
    const viewport = getEditorViewport();
    const center = getEditorPagePoint(viewport.left + viewport.width / 2, viewport.top + viewport.height / 2);
    drag = { pointerId: event.pointerId,
      x: event.target === frame ? point.x - center.x : 0,
      y: event.target === frame ? point.y - center.y : 0 };
    navigatorDragging = true;
    map.setPointerCapture(event.pointerId);
    pan(point, drag);
  });
  map.addEventListener("pointermove", (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    const point = getMapPoint(event);
    if (point) pan(point, drag);
  });
  map.addEventListener("lostpointercapture", () => {
    drag = null;
    navigatorDragging = false;
    updateNavigatorViewport();
  });
  map.addEventListener("keydown", (event) => {
    const offsets = { ArrowLeft: [-80, 0], ArrowRight: [80, 0], ArrowUp: [0, -80], ArrowDown: [0, 80] };
    if (!Object.hasOwn(offsets, event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    const [left, top] = offsets[event.key];
    elements.workspaceScroll.scrollBy(left, top);
  });
}

function applySurfaceTheme() {
  document.documentElement.style.setProperty("--bg", state.meta.background);
  document.documentElement.style.setProperty("--fg", state.meta.foreground);
  document.documentElement.style.setProperty("--accent", state.meta.accent);
  document.documentElement.style.setProperty("--surface", state.meta.surface);
}

function getElementWidth(element) {
  return Number.isFinite(element?.width) ? element.width : 320;
}

function getElementHeight(element) {
  if (!element) {
    return 180;
  }

  if (Number.isFinite(element.height)) {
    return element.height;
  }

  if (element.type === "title") {
    return Math.round((element.fontSize || 72) * 1.15);
  }

  if (element.type === "caption") {
    return Math.round((element.fontSize || 16) * 1.8);
  }

  if (element.type === "text") {
    return Math.round((element.fontSize || 28) * 3.2);
  }

  return 180;
}

function getBoundsFromPlacement(placement) {
  return {
    left: placement.x,
    top: placement.y,
    width: placement.width,
    height: placement.height,
    right: placement.x + placement.width,
    bottom: placement.y + placement.height,
    centerX: placement.x + placement.width / 2,
    centerY: placement.y + placement.height / 2,
  };
}

function getGroupBounds(placements) {
  if (!placements.length) {
    return null;
  }

  const rects = placements.map(getBoundsFromPlacement);
  const left = Math.min(...rects.map((rect) => rect.left));
  const top = Math.min(...rects.map((rect) => rect.top));
  const right = Math.max(...rects.map((rect) => rect.right));
  const bottom = Math.max(...rects.map((rect) => rect.bottom));

  return {
    left,
    top,
    right,
    bottom,
    width: right - left,
    height: bottom - top,
    centerX: left + (right - left) / 2,
    centerY: top + (bottom - top) / 2,
  };
}

function resolveSnapForPlacements(placements) {
  const groupBounds = getGroupBounds(placements);
  if (!groupBounds) {
    return { adjustX: 0, adjustY: 0, guides: [] };
  }

  const selectedIds = new Set(placements.map((placement) => placement.id));
  const candidatesX = [
    { coord: state.meta.pageWidth / 2, label: "Centre page", kind: "page" },
  ];
  const candidatesY = [
    { coord: state.meta.pageHeight / 2, label: "Milieu page", kind: "page" },
  ];

  state.elements.forEach((element) => {
    if (selectedIds.has(element.id)) {
      return;
    }

    const bounds = getBoundsFromPlacement({
      id: element.id,
      x: element.x,
      y: element.y,
      width: getElementWidth(element),
      height: getElementHeight(element),
    });

    candidatesX.push(
      { coord: bounds.left, label: "Aligne gauche", kind: "element" },
      { coord: bounds.centerX, label: "Aligne centre", kind: "element" },
      { coord: bounds.right, label: "Aligne droite", kind: "element" },
    );
    candidatesY.push(
      { coord: bounds.top, label: "Aligne haut", kind: "element" },
      { coord: bounds.centerY, label: "Aligne milieu", kind: "element" },
      { coord: bounds.bottom, label: "Aligne bas", kind: "element" },
    );
  });

  const snapX = resolveAxisSnap(
    [
      { coord: groupBounds.left },
      { coord: groupBounds.centerX },
      { coord: groupBounds.right },
    ],
    candidatesX,
  );
  const snapY = resolveAxisSnap(
    [
      { coord: groupBounds.top },
      { coord: groupBounds.centerY },
      { coord: groupBounds.bottom },
    ],
    candidatesY,
  );

  const guides = [];
  if (snapX) {
    guides.push({ axis: "x", coord: snapX.target.coord, label: snapX.target.label });
  }
  if (snapY) {
    guides.push({ axis: "y", coord: snapY.target.coord, label: snapY.target.label });
  }

  return {
    adjustX: snapX?.delta || 0,
    adjustY: snapY?.delta || 0,
    guides,
  };
}

function resolveAxisSnap(sourcePoints, targetPoints) {
  let bestSnap = null;

  sourcePoints.forEach((source) => {
    targetPoints.forEach((target) => {
      const delta = target.coord - source.coord;
      const distance = Math.abs(delta);
      if (distance > SNAP_THRESHOLD) {
        return;
      }

      if (!bestSnap || distance < bestSnap.distance) {
        bestSnap = { delta, distance, target };
      }
    });
  });

  return bestSnap;
}

function renderGuide(guide) {
  const node = document.createElement("div");
  node.className = `canvas-guide canvas-guide--${guide.axis}`;

  const label = document.createElement("span");
  label.className = "canvas-guide__label";
  label.textContent = guide.label;
  node.append(label);

  if (guide.axis === "x") {
    node.style.left = `${guide.coord}px`;
    node.style.top = "0";
    node.style.height = `${state.meta.pageHeight}px`;
  } else {
    node.style.top = `${guide.coord}px`;
    node.style.left = "0";
    node.style.width = `${state.meta.pageWidth}px`;
  }

  return node;
}

function togglePageSpaceEdit(type) {
  if (pageSpaceEditState?.type === type) {
    cancelPageSpaceEdit();
    setStatus("Modification d espace annulee.");
    return;
  }

  setLineDrawArmed(false);
  const amount = getPageSpaceAmount();
  pageSpaceEditState = {
    type: type === "remove" ? "remove" : "insert",
    amount,
    y: getVisiblePageSpaceY(),
  };
  syncPageSpaceEditUi();
  renderPageSpacePreview();
  setStatus(
    pageSpaceEditState.type === "insert"
      ? `Clique sur la page pour inserer ${amount} px. Echap annule.`
      : `Clique au debut d une zone vide de ${amount} px a retirer. Echap annule.`,
  );
}

function cancelPageSpaceEdit(removePreview = true) {
  pageSpaceEditState = null;
  syncPageSpaceEditUi();
  if (removePreview) {
    elements.pageCanvas?.querySelector("[data-page-space-preview]")?.remove();
  }
}

function syncPageSpaceEditUi() {
  const isInsert = pageSpaceEditState?.type === "insert";
  const isRemove = pageSpaceEditState?.type === "remove";
  elements.pageCanvas?.classList.toggle("is-editing-space", Boolean(pageSpaceEditState));
  elements.insertPageSpace?.classList.toggle("is-active", isInsert);
  elements.removePageSpace?.classList.toggle("is-active", isRemove);
  elements.insertPageSpace?.setAttribute("aria-pressed", String(isInsert));
  elements.removePageSpace?.setAttribute("aria-pressed", String(isRemove));
}

function getPageSpaceAmount() {
  const amount = clampNumber(elements.pageSpaceAmount?.value, 50, 100000, 800);
  if (elements.pageSpaceAmount) {
    elements.pageSpaceAmount.value = String(amount);
  }
  return amount;
}

function getVisiblePageSpaceY() {
  if (!elements.workspaceScroll || !elements.pageCanvas || !currentScale) {
    return Math.round(state.meta.pageHeight / 2);
  }
  const viewportRect = elements.workspaceScroll.getBoundingClientRect();
  const position = projectPointerToCanvas(
    viewportRect.left + viewportRect.width / 2,
    viewportRect.top + viewportRect.height * 0.42,
  );
  return clampNumber(position.y, 0, state.meta.pageHeight, 0);
}

function renderPageSpacePreview() {
  if (!pageSpaceEditState || !elements.pageCanvas) {
    return;
  }

  elements.pageCanvas.querySelector("[data-page-space-preview]")?.remove();
  const y = clampNumber(pageSpaceEditState.y, 0, state.meta.pageHeight, 0);
  const amount = pageSpaceEditState.type === "remove"
    ? getEffectiveRemovalAmount(y, pageSpaceEditState.amount)
    : pageSpaceEditState.amount;
  const preview = document.createElement("div");
  preview.className = `canvas-space-preview canvas-space-preview--${pageSpaceEditState.type}`;
  preview.dataset.pageSpacePreview = "true";
  preview.style.top = `${y}px`;
  preview.style.height = `${Math.max(2, amount)}px`;

  const label = document.createElement("span");
  label.className = "canvas-space-preview__label";
  label.textContent = pageSpaceEditState.type === "insert"
    ? `Inserer ${pageSpaceEditState.amount} px ici`
    : `Retirer ${amount} px ici`;
  preview.append(label);
  elements.pageCanvas.append(preview);
}

function applyPageSpaceEdit() {
  if (!pageSpaceEditState) {
    return;
  }
  const { type, amount } = pageSpaceEditState;
  const y = clampNumber(pageSpaceEditState.y, 0, state.meta.pageHeight, 0);
  if (type === "remove") {
    removePageSpaceAt(y, amount);
  } else {
    insertPageSpaceAt(y, amount);
  }
}

function insertSpaceBeforeSelection() {
  const selected = getSelectedElements();
  if (!selected.length) {
    setStatus("Selectionne au moins un bloc avant d inserer de l espace.");
    return;
  }
  cancelPageSpaceEdit();
  const y = Math.min(...selected.map((element) => element.y));
  insertPageSpaceAt(y, getPageSpaceAmount());
}

function insertPageSpaceAt(y, amount) {
  const cutY = clampNumber(y, 0, state.meta.pageHeight, 0);
  const safeAmount = clampNumber(amount, 50, 100000, 800);
  const crossingElements = state.elements.filter((element) =>
    element.y < cutY && element.y + getElementHeight(element) > cutY);

  if (crossingElements.length) {
    setStatus(`Impossible ici: la ligne traverse ${crossingElements[0].name || "un bloc"}. Place-la entre deux blocs.`);
    renderPageSpacePreview();
    return false;
  }

  const shiftedElements = state.elements.filter((element) => element.y >= cutY);
  shiftedElements.forEach((element) => {
    element.y += safeAmount;
  });
  state.meta.pageHeight += safeAmount;
  cancelPageSpaceEdit(false);
  renderEditor(true);
  setStatus(`${safeAmount} px inseres a y ${cutY}. ${shiftedElements.length} bloc(s) decales. Commande Z pour annuler.`);
  return true;
}

function removePageSpaceAt(y, amount) {
  const cutY = clampNumber(y, 0, state.meta.pageHeight, 0);
  const removableAmount = getEffectiveRemovalAmount(cutY, amount);
  if (removableAmount < 50) {
    setStatus("Impossible de reduire davantage la page a cet endroit.");
    renderPageSpacePreview();
    return false;
  }

  const bandEnd = cutY + removableAmount;
  const blockingElements = state.elements.filter((element) => {
    const top = element.y;
    const bottom = element.y + getElementHeight(element);
    return top < bandEnd && bottom > cutY;
  });
  if (blockingElements.length) {
    setStatus(`Zone non vide: ${blockingElements[0].name || "un bloc"} empeche la suppression.`);
    renderPageSpacePreview();
    return false;
  }

  const shiftedElements = state.elements.filter((element) => element.y >= bandEnd);
  shiftedElements.forEach((element) => {
    element.y -= removableAmount;
  });
  state.meta.pageHeight -= removableAmount;
  cancelPageSpaceEdit(false);
  renderEditor(true);
  setStatus(`${removableAmount} px retires a y ${cutY}. ${shiftedElements.length} bloc(s) remontes. Commande Z pour annuler.`);
  return true;
}

function getEffectiveRemovalAmount(y, amount) {
  const cutY = clampNumber(y, 0, state.meta.pageHeight, 0);
  return Math.max(0, Math.min(
    clampNumber(amount, 50, 100000, 800),
    state.meta.pageHeight - cutY,
    state.meta.pageHeight - MIN_PAGE_HEIGHT,
  ));
}

function createElement(type, position = null) {
  const fallbackPosition = {
    x: 120,
    y: 160 + state.elements.length * 40,
  };
  const base = {
    id: crypto.randomUUID(),
    groupId: null,
    type,
    name: elementLabel(type),
    notes: "",
    linkUrl: "",
    linkNewTab: true,
    x: clampNumber(position?.x, 0, Number.POSITIVE_INFINITY, fallbackPosition.x),
    y: clampNumber(position?.y, 0, Number.POSITIVE_INFINITY, fallbackPosition.y),
    width: 420,
    z: nextZIndex(),
  };

  if (type === "title") {
    return {
      ...base,
      content: "Nouveau titre",
      width: 860,
      fontSize: 72,
      fontFamily: "default",
      letterSpacing: -0.08,
      textCase: "uppercase",
      textAlign: "left",
      lineHeight: 0.92,
      color: state.meta.foreground,
    };
  }

  if (type === "text") {
    return {
      ...base,
      content: "Nouveau paragraphe",
      width: 440,
      fontSize: 28,
      fontFamily: "default",
      letterSpacing: 0,
      textCase: "none",
      textAlign: "left",
      lineHeight: 1.45,
      color: state.meta.foreground,
    };
  }

  if (type === "caption") {
    return {
      ...base,
      content: "Nouvelle legende",
      width: 280,
      fontSize: 16,
      fontFamily: "default",
      letterSpacing: 0,
      textCase: "none",
      textAlign: "left",
      lineHeight: 1.4,
      color: state.meta.foreground,
    };
  }

  if (type === "image") {
    return {
      ...base,
      src: "media/image-01.jpg",
      alt: "",
      caption: "",
      width: 520,
      height: 360,
      opacity: 100,
      cropEnabled: false,
      cropZoom: 100,
      cropX: 0,
      cropY: 0,
      rotation: 0,
      mirrorX: false,
      mirrorY: false,
    };
  }

  if (type === "shape") {
    return {
      ...base,
      width: 260,
      height: 180,
      shapeKind: "rectangle",
      strokeEnabled: true,
      strokeWidth: 2,
      strokeColor: state.meta.foreground,
      fillEnabled: true,
      fillColor: state.meta.accent,
      opacity: 100,
      lineDirection: "horizontal",
      lineStyle: "solid",
      lineStart: "none",
      lineEnd: "arrow",
      lineStartX: null,
      lineStartY: null,
      lineEndX: null,
      lineEndY: null,
    };
  }

  if (type === "gallery") {
    return {
      ...base,
      items: [],
      caption: "",
      width: 860,
      height: 520,
      columns: 3,
      gap: 12,
    };
  }

  if (type === "video") {
    return {
      ...base,
      src: "media/video-01.mp4",
      caption: "",
      width: 520,
      height: 320,
      controls: true,
      muted: true,
      loop: false,
      autoplay: false,
      playOnView: false,
    };
  }

  if (type === "audio") {
    return {
      ...base,
      src: "media/audio-01.mp3",
      caption: "",
      width: 420,
      height: 84,
      controls: true,
      muted: false,
      loop: false,
      autoplay: false,
    };
  }

  if (type === "embed") {
    return {
      ...base,
      url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      embedMode: "url",
      iframeCode: "",
      caption: "",
      width: 520,
      height: 320,
    };
  }

  if (type === "file") {
    return { ...base, src: "", fileLabel: "", width: 360, height: 80 };
  }

  return base;
}

function elementLabel(type) {
  return {
    title: "Titre",
    text: "Paragraphe",
    caption: "Legende",
    image: "Image",
    shape: "Forme",
    gallery: "Galerie",
    video: "Video",
    audio: "Audio",
    embed: "Embed",
    file: "Fichier",
  }[type] || type;
}

function nextZIndex() {
  return state.elements.reduce((max, element) => Math.max(max, element.z || 0), 0) + 1;
}

function reconcileSelection() {
  const existingIds = new Set(state.elements.map((element) => element.id));
  selectedElementIds = new Set([...selectedElementIds].filter((id) => existingIds.has(id)));
  selectedElementOrder = selectedElementOrder.filter((id) => existingIds.has(id) && selectedElementIds.has(id));

  if (selectedElementId && !existingIds.has(selectedElementId)) {
    selectedElementId = null;
  }

  selectedElementIds.forEach((id) => {
    if (!selectedElementOrder.includes(id)) {
      selectedElementOrder.push(id);
    }
  });

  if (!selectedElementId && selectedElementIds.size) {
    selectedElementId = selectedElementOrder[selectedElementOrder.length - 1] ?? null;
  }

  if (selectedElementId) {
    selectedElementIds.add(selectedElementId);
    if (!selectedElementOrder.includes(selectedElementId)) {
      selectedElementOrder.push(selectedElementId);
    }
  }
}

function clearSelection() {
  selectedElementId = null;
  selectedElementIds = new Set();
  selectedElementOrder = [];
}

function setSingleSelection(id) {
  selectedElementId = id || null;
  selectedElementIds = new Set(selectedElementId ? [selectedElementId] : []);
  selectedElementOrder = selectedElementId ? [selectedElementId] : [];
}

function setSelection(ids, activeId = null) {
  const uniqueIds = [...new Set((Array.isArray(ids) ? ids : []).filter(Boolean))];
  selectedElementIds = new Set(uniqueIds);
  selectedElementOrder = uniqueIds.slice();
  selectedElementId =
    activeId && selectedElementIds.has(activeId)
      ? activeId
      : (selectedElementOrder[selectedElementOrder.length - 1] ?? null);
}

function ensureSelectedId(id) {
  if (!id) {
    return;
  }

  if (!selectedElementIds.has(id)) {
    selectedElementIds.add(id);
  }
  if (!selectedElementOrder.includes(id)) {
    selectedElementOrder.push(id);
  }
  selectedElementId = id;
}

function toggleSelection(id) {
  if (!id) {
    return;
  }

  if (selectedElementIds.has(id)) {
    selectedElementIds.delete(id);
    selectedElementOrder = selectedElementOrder.filter((entry) => entry !== id);
    if (editingElementId === id) {
      editingElementId = null;
    }
    if (selectedElementId === id) {
      selectedElementId = selectedElementOrder[selectedElementOrder.length - 1] ?? null;
    }
    if (!selectedElementIds.size) {
      selectedElementId = null;
    }
    return;
  }

  selectedElementIds.add(id);
  selectedElementOrder.push(id);
  selectedElementId = id;
}

function getOrderedSelectedElements() {
  return selectedElementOrder
    .map((id) => getElementById(id))
    .filter(Boolean);
}

function getElementsInGroup(groupId) {
  if (!groupId) {
    return [];
  }

  return state.elements.filter((element) => element.groupId === groupId);
}

function selectElementOrGroup(id) {
  const element = getElementById(id);
  if (!element) {
    return;
  }

  if (element.groupId) {
    const groupMembers = getElementsInGroup(element.groupId).map((member) => member.id);
    setSelection(groupMembers, id);
    return;
  }

  setSingleSelection(id);
}

function getSelectedSharedGroupId(targetElements = getSelectedElements()) {
  if (!targetElements.length) {
    return null;
  }

  const groupId = targetElements[0]?.groupId;
  if (!groupId) {
    return null;
  }

  return targetElements.every((element) => element.groupId === groupId) ? groupId : null;
}

function isElementSelected(id) {
  return selectedElementIds.has(id);
}

function getSelectedElements() {
  return state.elements.filter((element) => selectedElementIds.has(element.id));
}

function getSelectedElement() {
  return state.elements.find((element) => element.id === selectedElementId) || null;
}

function getElementById(id) {
  return state.elements.find((element) => element.id === id) || null;
}

function syncSelectionFields() {
  const element = getSelectedElement();
  if (!element || mode !== "editor" || selectedElementIds.size !== 1) {
    return;
  }

  const x = elements.selectionPanel.querySelector("[data-field-id='selection-x']");
  const y = elements.selectionPanel.querySelector("[data-field-id='selection-y']");
  const width = elements.selectionPanel.querySelector("[data-field-id='selection-width']");
  const height = elements.selectionPanel.querySelector("[data-field-id='selection-height']");
  if (x) {
    x.value = String(element.x);
  }
  if (y) {
    y.value = String(element.y);
  }
  if (width) {
    width.value = String(element.width || 0);
  }
  if (height && typeof element.height === "number") {
    height.value = String(element.height);
  }
}

function deleteSelectedElement() {
  if (!selectedElementIds.size) {
    return;
  }

  const idsToDelete = new Set(selectedElementIds);
  state.elements = state.elements.filter((element) => !idsToDelete.has(element.id));
  if (editingElementId && idsToDelete.has(editingElementId)) {
    editingElementId = null;
  }
  setSingleSelection(state.elements[0]?.id ?? null);
  setStatus(idsToDelete.size > 1 ? `${idsToDelete.size} elements supprimes.` : "Element supprime.");
  renderEditor(true);
}

function changeSelectedZ(delta) {
  const selectedElements = getSelectedElements();
  if (!selectedElements.length) {
    return;
  }

  selectedElements.forEach((element) => {
    element.z = Math.max(1, element.z + delta);
  });
  setStatus(selectedElements.length > 1 ? "Ordre des calques du groupe mis a jour." : "Ordre de calque mis a jour.");
  renderEditor(true);
}

function duplicateSelectedElements() {
  const selectedElements = getSelectedElements();
  if (!selectedElements.length) {
    return;
  }

  const duplicatedGroupIds = new Map();
  const duplicates = selectedElements.map((element) => {
    const copy = structuredClone(element);
    copy.id = crypto.randomUUID();
    if (element.groupId) {
      if (!duplicatedGroupIds.has(element.groupId)) {
        duplicatedGroupIds.set(element.groupId, crypto.randomUUID());
      }
      copy.groupId = duplicatedGroupIds.get(element.groupId);
    }
    copy.x = Math.max(0, element.x + 24);
    copy.y = Math.max(0, element.y + 24);
    copy.z = nextZIndex();
    copy.name = `${element.name || elementLabel(element.type)} copie`;
    return copy;
  });

  state.elements.push(...duplicates);
  setSelection(
    duplicates.map((element) => element.id),
    duplicates[duplicates.length - 1]?.id ?? null,
  );
  setStatus(duplicates.length > 1 ? `${duplicates.length} elements dupliques.` : "Element duplique.");
  renderEditor(true);
}

function copySelectedElementsToClipboard() {
  const selectedElements = getOrderedSelectedElements();
  if (!selectedElements.length) {
    setStatus("Aucun bloc selectionne a copier.");
    return;
  }

  elementClipboard = {
    elements: selectedElements.map((element) => structuredClone(element)),
    bounds: getElementsBounds(selectedElements),
  };

  setStatus(selectedElements.length > 1 ? `${selectedElements.length} blocs copies.` : "Bloc copie.");
}

function pasteClipboardElementsAtViewport() {
  if (!elementClipboard?.elements?.length) {
    setStatus("Aucun bloc en memoire a coller.");
    return;
  }

  const sourceElements = structuredClone(elementClipboard.elements);
  const sourceBounds = elementClipboard.bounds || getElementsBounds(sourceElements);
  const targetPlacement = getVisibleViewportPlacement(sourceBounds.width, sourceBounds.height);
  const deltaX = Math.round(targetPlacement.x - sourceBounds.x);
  const deltaY = Math.round(targetPlacement.y - sourceBounds.y);
  const pastedGroupIds = new Map();

  const pastedElements = sourceElements.map((element) => {
    const copy = structuredClone(element);
    copy.id = crypto.randomUUID();
    if (element.groupId) {
      if (!pastedGroupIds.has(element.groupId)) {
        pastedGroupIds.set(element.groupId, crypto.randomUUID());
      }
      copy.groupId = pastedGroupIds.get(element.groupId);
    }

    copy.x = Math.round(copy.x + deltaX);
    copy.y = Math.round(copy.y + deltaY);
    copy.z = nextZIndex();
    copy.name = `${element.name || elementLabel(element.type)} copie`;

    const normalized = normalizeElement(copy);
    const maxX = Math.max(0, state.meta.pageWidth - getElementWidth(normalized));
    const maxY = Math.max(0, state.meta.pageHeight - getElementHeight(normalized));
    normalized.x = clampNumber(normalized.x, 0, maxX, normalized.x);
    normalized.y = clampNumber(normalized.y, 0, maxY, normalized.y);
    return normalized;
  });

  state.elements.push(...pastedElements);
  setSelection(
    pastedElements.map((element) => element.id),
    pastedElements[pastedElements.length - 1]?.id ?? null,
  );
  editingElementId = null;
  cropModeElementId = null;
  hideCanvasContextMenu();
  setStatus(pastedElements.length > 1 ? `${pastedElements.length} blocs colles.` : "Bloc colle.");
  renderEditor(true);
}

function centerSelectedElements(axis = "both") {
  const selectedElements = getSelectedElements();
  if (!selectedElements.length) {
    return;
  }

  centerElementsInViewport(selectedElements, axis);

  const label =
    axis === "x" ? "Bloc centre horizontalement dans la zone visible." :
    axis === "y" ? "Bloc centre verticalement dans la zone visible." :
    "Bloc centre dans la zone visible.";
  setStatus(label);
  renderEditor(true);
}

function alignSelectedElements(targetElements, mode, referenceMode = "group") {
  if (!Array.isArray(targetElements) || targetElements.length < 2) {
    return;
  }

  if (referenceMode === "first") {
    const anchor = targetElements[0];
    if (!anchor) {
      return;
    }

    const anchorLeft = anchor.x;
    const anchorRight = anchor.x + getElementWidth(anchor);
    const anchorTop = anchor.y;
    const anchorBottom = anchor.y + getElementHeight(anchor);
    const anchorCenterX = anchorLeft + getElementWidth(anchor) / 2;
    const anchorCenterY = anchorTop + getElementHeight(anchor) / 2;

    targetElements.slice(1).forEach((element) => {
      if (mode === "left") {
        element.x = clampNumber(anchorLeft, 0, Math.max(0, state.meta.pageWidth - getElementWidth(element)), element.x);
        return;
      }

      if (mode === "right") {
        element.x = clampNumber(
          Math.round(anchorRight - getElementWidth(element)),
          0,
          Math.max(0, state.meta.pageWidth - getElementWidth(element)),
          element.x,
        );
        return;
      }

      if (mode === "top") {
        element.y = clampNumber(anchorTop, 0, Math.max(0, state.meta.pageHeight - getElementHeight(element)), element.y);
        return;
      }

      if (mode === "bottom") {
        element.y = clampNumber(
          Math.round(anchorBottom - getElementHeight(element)),
          0,
          Math.max(0, state.meta.pageHeight - getElementHeight(element)),
          element.y,
        );
        return;
      }

      if (mode === "middle-v") {
        element.x = clampNumber(
          Math.round(anchorCenterX - getElementWidth(element) / 2),
          0,
          Math.max(0, state.meta.pageWidth - getElementWidth(element)),
          element.x,
        );
        return;
      }

      if (mode === "middle-h") {
        element.y = clampNumber(
          Math.round(anchorCenterY - getElementHeight(element) / 2),
          0,
          Math.max(0, state.meta.pageHeight - getElementHeight(element)),
          element.y,
        );
      }
    });

    const anchorLabelMap = {
      top: "Selection alignee en haut sur le 1er bloc.",
      bottom: "Selection alignee en bas sur le 1er bloc.",
      left: "Selection alignee a gauche sur le 1er bloc.",
      right: "Selection alignee a droite sur le 1er bloc.",
      "middle-h": "Selection alignee sur le milieu horizontal du 1er bloc.",
      "middle-v": "Selection alignee sur le milieu vertical du 1er bloc.",
    };

    setStatus(anchorLabelMap[mode] || "Selection alignee sur le 1er bloc.");
    renderEditor(true);
    return;
  }

  const bounds = getElementsBounds(targetElements);
  const centerX = bounds.x + bounds.width / 2;
  const centerY = bounds.y + bounds.height / 2;

  targetElements.forEach((element) => {
    if (mode === "left") {
      element.x = Math.round(bounds.x);
      return;
    }

    if (mode === "right") {
      element.x = Math.round(bounds.x + bounds.width - getElementWidth(element));
      return;
    }

    if (mode === "top") {
      element.y = Math.round(bounds.y);
      return;
    }

    if (mode === "bottom") {
      element.y = Math.round(bounds.y + bounds.height - getElementHeight(element));
      return;
    }

    if (mode === "middle-v") {
      element.x = Math.round(centerX - getElementWidth(element) / 2);
      return;
    }

    if (mode === "middle-h") {
      element.y = Math.round(centerY - getElementHeight(element) / 2);
    }
  });

  const labelMap = {
    top: "Selection alignee en haut.",
    bottom: "Selection alignee en bas.",
    left: "Selection alignee a gauche.",
    right: "Selection alignee a droite.",
    "middle-h": "Selection alignee sur le milieu horizontal.",
    "middle-v": "Selection alignee sur le milieu vertical.",
  };

  setStatus(labelMap[mode] || "Selection alignee.");
  renderEditor(true);
}

function distributeSelectedElements(targetElements, axis = "x") {
  if (!Array.isArray(targetElements) || targetElements.length < 3) {
    setStatus("Selectionne au moins 3 blocs pour distribuer l espacement.");
    return;
  }

  const sorted = targetElements
    .slice()
    .sort((a, b) => (axis === "x" ? a.x - b.x : a.y - b.y) || (a.z - b.z));

  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  if (axis === "x") {
    const start = first.x;
    const end = last.x + getElementWidth(last);
    const totalWidth = sorted.reduce((sum, element) => sum + getElementWidth(element), 0);
    const gap = (end - start - totalWidth) / (sorted.length - 1);
    let cursor = start + getElementWidth(first) + gap;

    sorted.slice(1, -1).forEach((element) => {
      element.x = clampNumber(
        Math.round(cursor),
        0,
        Math.max(0, state.meta.pageWidth - getElementWidth(element)),
        element.x,
      );
      cursor += getElementWidth(element) + gap;
    });

    setStatus("Selection distribuee horizontalement.");
    renderEditor(true);
    return;
  }

  const start = first.y;
  const end = last.y + getElementHeight(last);
  const totalHeight = sorted.reduce((sum, element) => sum + getElementHeight(element), 0);
  const gap = (end - start - totalHeight) / (sorted.length - 1);
  let cursor = start + getElementHeight(first) + gap;

  sorted.slice(1, -1).forEach((element) => {
    element.y = clampNumber(
      Math.round(cursor),
      0,
      Math.max(0, state.meta.pageHeight - getElementHeight(element)),
      element.y,
    );
    cursor += getElementHeight(element) + gap;
  });

  setStatus("Selection distribuee verticalement.");
  renderEditor(true);
}

function groupSelectedElements(targetElements) {
  if (!Array.isArray(targetElements) || targetElements.length < 2) {
    setStatus("Selectionne au moins 2 blocs pour creer un groupe.");
    return;
  }

  const groupId = crypto.randomUUID();
  targetElements.forEach((element) => {
    element.groupId = groupId;
  });
  setStatus("Groupe cree.");
  renderEditor(true);
}

function ungroupSelectedElements(targetElements) {
  if (!Array.isArray(targetElements) || !targetElements.length) {
    return;
  }

  const groupedTargets = targetElements.filter((element) => element.groupId);
  if (!groupedTargets.length) {
    setStatus("Aucun groupe a dissocier dans la selection.");
    return;
  }

  groupedTargets.forEach((element) => {
    element.groupId = null;
  });
  setStatus("Groupe dissocie.");
  renderEditor(true);
}

function centerElementsInViewport(targetElements, axis = "both") {
  if (!Array.isArray(targetElements) || !targetElements.length) {
    return;
  }

  const bounds = getElementsBounds(targetElements);
  const target = getVisibleViewportPlacement(bounds.width, bounds.height);
  const deltaX = Math.round(target.x - bounds.x);
  const deltaY = Math.round(target.y - bounds.y);

  targetElements.forEach((element) => {
    if (axis === "x" || axis === "both") {
      const maxX = Math.max(0, state.meta.pageWidth - getElementWidth(element));
      element.x = clampNumber(element.x + deltaX, 0, maxX, element.x);
    }
    if (axis === "y" || axis === "both") {
      const maxY = Math.max(0, state.meta.pageHeight - getElementHeight(element));
      element.y = clampNumber(element.y + deltaY, 0, maxY, element.y);
    }
  });
}

function getElementsBounds(targetElements) {
  const first = targetElements[0];
  let minX = first?.x || 0;
  let minY = first?.y || 0;
  let maxX = minX + getElementWidth(first);
  let maxY = minY + getElementHeight(first);

  targetElements.slice(1).forEach((element) => {
    minX = Math.min(minX, element.x);
    minY = Math.min(minY, element.y);
    maxX = Math.max(maxX, element.x + getElementWidth(element));
    maxY = Math.max(maxY, element.y + getElementHeight(element));
  });

  return {
    x: minX,
    y: minY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };
}

function openPresentationWindow() {
  persistState();
  const presentationWindow = window.open(
    "about:blank",
    "scroll-presentation-window",
    "popup=yes,width=1400,height=920,left=460,top=40",
  );

  if (!presentationWindow) {
    setStatus("La fenetre de presentation a ete bloquee par le navigateur.");
    return;
  }

  presentationWindow.location.href = "presentation.html";
  presentationWindow.focus();

  const notesWindow = openNotesWindow();

  if (!notesWindow) {
    setStatus("La fenetre de notes a sans doute ete bloquee. Utilise le bouton Notes dans la presentation.");
    return;
  }

  setStatus("Presentation et notes ouvertes.");
}

function openNotesWindow() {
  const notesWindow = window.open(
    "about:blank",
    "scroll-presentation-notes",
    "popup=yes,width=460,height=920,left=40,top=40",
  );

  if (!notesWindow) {
    return null;
  }

  notesWindow.location.href = "notes.html";
  return notesWindow;
}

async function copyCoursePath() {
  const path = state.meta.courseFolder?.path?.trim();
  if (!path) {
    setStatus("Aucun chemin de dossier n est renseigne.");
    return;
  }

  try {
    await navigator.clipboard.writeText(path);
    setStatus("Chemin du dossier copie dans le presse-papiers.");
  } catch (error) {
    setStatus("Impossible de copier automatiquement le chemin.");
  }
}

function prepareSaveInstructions() {
  const configuredPath = state.meta.courseFolder?.path?.trim() || "[dossier du cours]";
  const path = getCourseRootPath(configuredPath);
  const snapshotFile = buildSnapshotFileName();
  setStatus(`Sauvegarde: exporte course.json vers ${path} puis place ${snapshotFile} dans ${path}/versions/`);
}

function exportJsonFile(kind = "current") {
  const elementCount = state.elements.length;
  if (
    elementCount === 0 &&
    !window.confirm("Cette presentation ne contient aucun element. Veux-tu quand meme exporter un JSON vide ?")
  ) {
    setStatus("Export annule: la presentation est vide.");
    return;
  }

  const payload = JSON.stringify(state, null, 2);
  const fileName = kind === "snapshot" ? buildSnapshotFileName() : "course.json";
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
  setStatus(
    kind === "snapshot"
      ? `Version exportee: ${fileName} (${elementCount} element(s)).`
      : `course.json exporte (${elementCount} element(s)).`,
  );
}

async function saveJsonWithPicker() {
  const elementCount = state.elements.length;
  const fileName = buildCourseFileName();

  if (typeof window.showSaveFilePicker !== "function") {
    exportJsonDownload(fileName);
    setStatus(`Boite de sauvegarde indisponible: ${fileName} telecharge (${elementCount} element(s)).`);
    return;
  }

  try {
    const fileHandle = await window.showSaveFilePicker({
      suggestedName: fileName,
      types: [
        {
          description: "Document JSON",
          accept: { "application/json": [".json"] },
        },
      ],
    });
    const writable = await fileHandle.createWritable();
    await writable.write(JSON.stringify(state, null, 2));
    await writable.close();
    setStatus(`JSON sauvegarde: ${fileHandle.name} (${elementCount} element(s)).`);
  } catch (error) {
    if (error?.name === "AbortError") {
      setStatus("Sauvegarde annulee.");
      return;
    }
    console.error("Impossible de sauvegarder le JSON", error);
    setStatus("Impossible de sauvegarder le JSON.");
  }
}

function exportJsonDownload(fileName) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

async function exportWebPackage() {
  const button = elements.exportWebPackage;
  if (button) {
    button.disabled = true;
  }

  try {
    setStatus("Preparation de l export web...");
    const folderName = slugifyFileName(state.meta.title || state.meta.courseFolder?.name || "presentation");
    const exportedState = createWebExportState();
    const files = [
      { name: `${folderName}/media/`, data: new Uint8Array(), directory: true },
      { name: `${folderName}/fonts/`, data: new Uint8Array(), directory: true },
    ];

    await bundleWebExportMedia(exportedState, folderName, files);

    setStatus("Ajout des polices et du moteur de presentation...");
    const [styleText, appText, licenseText] = await Promise.all([
      fetchTextAsset("style.css"),
      fetchTextAsset("app.js"),
      fetchTextAsset("LICENSE"),
    ]);
    files.push({ name: `${folderName}/LICENSE`, data: licenseText });

    for (const fontFile of EXPORT_FONT_ASSETS) {
      const response = await fetch(`assets/fonts/${encodeURIComponent(fontFile)}`, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Fichier de police introuvable: ${fontFile}`);
      }
      files.push({ name: `${folderName}/fonts/${fontFile}`, data: await response.blob() });
    }

    const publicJson = JSON.stringify(exportedState, null, 2);
    files.push({ name: `${folderName}/course.json`, data: publicJson });
    files.push({
      name: `${folderName}/index.html`,
      data: buildStandalonePresentationHtml(exportedState, styleText, appText),
    });

    setStatus("Creation du fichier ZIP...");
    const zipBlob = await createZipBlob(files);
    downloadBlob(zipBlob, `${folderName}-web.zip`);
    setStatus(`Export web termine: ${folderName}-web.zip. Les notes ne sont pas incluses.`);
  } catch (error) {
    console.error("Impossible de creer l export web", error);
    setStatus(`Export web impossible: ${error?.message || "erreur inconnue"}.`);
  } finally {
    if (button) {
      button.disabled = false;
    }
  }
}

function createWebExportState() {
  const exportedState = structuredClone(state);
  exportedState.meta.courseFolder = {
    name: exportedState.meta.courseFolder?.name || exportedState.meta.title || "",
    path: "",
  };
  exportedState.elements.forEach((element) => {
    delete element.notes;
  });
  return exportedState;
}

async function bundleWebExportMedia(exportedState, folderName, files) {
  const references = collectWebExportMediaReferences(exportedState);
  const bundledSources = new Map();
  const usedNames = new Set();

  for (let index = 0; index < references.length; index += 1) {
    const reference = references[index];
    if (!shouldBundleMediaSource(reference.source)) {
      continue;
    }

    if (bundledSources.has(reference.source)) {
      reference.apply(bundledSources.get(reference.source));
      continue;
    }

    setStatus(`Ajout du media ${index + 1}/${references.length}...`);
    const fetchUrl = resolveExportMediaFetchUrl(reference.source);
    const response = await fetch(fetchUrl, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Media inaccessible: ${getSourceDisplayName(reference.source)}`);
    }

    const blob = await response.blob();
    const fileName = allocateExportMediaName(reference.source, blob.type, usedNames);
    const publicPath = `media/${encodeURIComponent(fileName)}`;
    bundledSources.set(reference.source, publicPath);
    reference.apply(publicPath);
    files.push({ name: `${folderName}/media/${fileName}`, data: blob });
  }
}

function collectWebExportMediaReferences(exportedState) {
  const references = [];
  const addReference = (owner, key) => {
    const source = String(owner?.[key] || "").trim();
    if (source) {
      references.push({ source, apply: (value) => { owner[key] = value; } });
    }
  };

  exportedState.elements.forEach((element) => {
    if (["image", "video", "audio", "file"].includes(element.type)) {
      addReference(element, "src");
    } else if (element.type === "embed") {
      addReference(element, "url");
    } else if (element.type === "gallery" && Array.isArray(element.items)) {
      element.items.forEach((item) => addReference(item, "src"));
    }
  });

  return references;
}

function shouldBundleMediaSource(source) {
  const value = String(source || "").trim();
  if (!value) {
    return false;
  }
  if (/^(data:|blob:)/i.test(value)) {
    return true;
  }
  if (/^(mailto:|tel:|javascript:)/i.test(value)) {
    return false;
  }
  if (/^[a-zA-Z0-9_-]{11}$/.test(value) && extractYouTubeVideoId(value)) {
    return false;
  }

  try {
    const url = new URL(value, window.location.href);
    if (["http:", "https:"].includes(url.protocol) && url.origin !== window.location.origin) {
      return false;
    }
  } catch (error) {
    return true;
  }

  return true;
}

function resolveExportMediaFetchUrl(source) {
  const value = String(source || "").trim();
  if (/^(data:|blob:)/i.test(value) || value.startsWith("/api/")) {
    return value;
  }

  const normalizedValue = value.replace(/^\.\//, "").replace(/^\//, "");
  const exactItem = mediaLibrary.find((item) => {
    const candidates = [item.path, item.webPath].filter(Boolean).map((candidate) =>
      String(candidate).replace(/^\.\//, "").replace(/^\//, ""));
    return candidates.includes(normalizedValue);
  });
  if (exactItem?.webPath) {
    return exactItem.webPath;
  }

  const sourceName = getSourceDisplayName(value);
  const matchingItems = mediaLibrary.filter((item) => item.name === sourceName);
  if (matchingItems.length === 1 && matchingItems[0].webPath) {
    return matchingItems[0].webPath;
  }

  return value;
}

function allocateExportMediaName(source, mimeType, usedNames) {
  let candidate = getSourceDisplayName(source);
  if (!candidate || !candidate.includes(".")) {
    candidate = `media${extensionForMimeType(mimeType)}`;
  }
  candidate = sanitizeFileSegment(candidate) || `media${extensionForMimeType(mimeType)}`;

  const dotIndex = candidate.lastIndexOf(".");
  const base = dotIndex > 0 ? candidate.slice(0, dotIndex) : candidate;
  const extension = dotIndex > 0 ? candidate.slice(dotIndex) : "";
  let uniqueName = candidate;
  let suffix = 2;
  while (usedNames.has(uniqueName.toLowerCase())) {
    uniqueName = `${base}-${suffix}${extension}`;
    suffix += 1;
  }
  usedNames.add(uniqueName.toLowerCase());
  return uniqueName;
}

function getSourceDisplayName(source) {
  const value = String(source || "").trim();
  try {
    const url = new URL(value, window.location.href);
    const fileParameter = url.searchParams.get("file");
    const pathValue = fileParameter || decodeURIComponent(url.pathname);
    return pathValue.split(/[\\/]/).filter(Boolean).pop() || "";
  } catch (error) {
    return value.split(/[\\/]/).filter(Boolean).pop()?.split("?")[0] || "";
  }
}

function extensionForMimeType(mimeType) {
  const extensions = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/gif": ".gif",
    "image/webp": ".webp",
    "image/svg+xml": ".svg",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "audio/mpeg": ".mp3",
    "audio/wav": ".wav",
    "audio/ogg": ".ogg",
    "application/pdf": ".pdf",
  };
  return extensions[String(mimeType || "").split(";")[0].toLowerCase()] || ".bin";
}

function buildStandalonePresentationHtml(exportedState, styleText, appText) {
  const title = escapeHtml(exportedState.meta.title || "Presentation");
  const publicStyle = styleText
    .replaceAll("assets/fonts/", "fonts/")
    .replace(/<\/style/gi, "<\\/style");
  const publicApp = appText.replace(/<\/script/gi, "<\\/script");
  const embeddedState = JSON.stringify(exportedState).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <style>${publicStyle}</style>
  </head>
  <body data-mode="presentation">
    <main id="presentation-shell" class="presentation-shell">
      <div id="page-stage" class="page-stage presentation-stage">
        <div id="page-canvas" class="page-surface page-surface--presentation"></div>
      </div>
    </main>
    <script>window.__EXPORTED_COURSE_STATE__ = ${embeddedState};</script>
    <script>${publicApp}</script>
  </body>
</html>`;
}

async function fetchTextAsset(path) {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Fichier necessaire introuvable: ${path}`);
  }
  return response.text();
}

function slugifyFileName(value) {
  const slug = String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "presentation";
}

function sanitizeFileSegment(value) {
  return String(value || "")
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 160)
    .trim();
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function createZipBlob(files) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let localOffset = 0;
  let centralSize = 0;

  for (const file of files) {
    const name = file.directory && !file.name.endsWith("/") ? `${file.name}/` : file.name;
    const nameBytes = encoder.encode(name);
    const data = await zipDataToBytes(file.data);
    const crc = crc32(data);
    const { time, date } = zipDosDateTime(new Date());
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(localHeader.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0x0800, true);
    localView.setUint16(8, 0, true);
    localView.setUint16(10, time, true);
    localView.setUint16(12, date, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, data.length, true);
    localView.setUint32(22, data.length, true);
    localView.setUint16(26, nameBytes.length, true);
    localHeader.set(nameBytes, 30);
    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const centralView = new DataView(centralHeader.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint16(8, 0x0800, true);
    centralView.setUint16(10, 0, true);
    centralView.setUint16(12, time, true);
    centralView.setUint16(14, date, true);
    centralView.setUint32(16, crc, true);
    centralView.setUint32(20, data.length, true);
    centralView.setUint32(24, data.length, true);
    centralView.setUint16(28, nameBytes.length, true);
    centralView.setUint32(38, file.directory ? 0x10 : 0, true);
    centralView.setUint32(42, localOffset, true);
    centralHeader.set(nameBytes, 46);
    centralParts.push(centralHeader);

    localOffset += localHeader.length + data.length;
    centralSize += centralHeader.length;
    if (localOffset > 0xffffffff) {
      throw new Error("Le ZIP depasse la limite de 4 Go.");
    }
  }

  const endRecord = new Uint8Array(22);
  const endView = new DataView(endRecord.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, files.length, true);
  endView.setUint16(10, files.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, localOffset, true);
  return new Blob([...localParts, ...centralParts, endRecord], { type: "application/zip" });
}

async function zipDataToBytes(data) {
  if (data instanceof Uint8Array) {
    return data;
  }
  if (data instanceof Blob) {
    return new Uint8Array(await data.arrayBuffer());
  }
  return new TextEncoder().encode(String(data ?? ""));
}

function crc32(bytes) {
  if (!crc32.table) {
    crc32.table = new Uint32Array(256);
    for (let index = 0; index < 256; index += 1) {
      let value = index;
      for (let bit = 0; bit < 8; bit += 1) {
        value = (value & 1) ? (0xedb88320 ^ (value >>> 1)) : (value >>> 1);
      }
      crc32.table[index] = value >>> 0;
    }
  }

  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = crc32.table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function zipDosDateTime(value) {
  const year = Math.max(1980, value.getFullYear());
  return {
    time: (value.getHours() << 11) | (value.getMinutes() << 5) | Math.floor(value.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((value.getMonth() + 1) << 5) | value.getDate(),
  };
}

function importJsonFile(event) {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const importedState = normalizeState(parsed);
      const importedElementCount = importedState.elements.length;
      if (
        importedElementCount === 0 &&
        state.elements.length > 0 &&
        !window.confirm(
          `Le fichier ${file.name} ne contient aucun element. L importer remplacerait la presentation actuelle. Continuer ?`,
        )
      ) {
        setStatus(`Import annule: ${file.name} est vide.`);
        return;
      }

      state = importedState;
      setSingleSelection(state.elements[0]?.id ?? null);
      editingElementId = null;
      setStatus(`JSON importe: ${file.name} (${importedElementCount} element(s)).`);
      renderEditor(true);
      loadMediaLibrary();
    } catch (error) {
      setStatus("Le fichier JSON est invalide.");
    } finally {
      elements.importJson.value = "";
    }
  };
  reader.readAsText(file);
}

function getCourseRootPath(value) {
  const path = String(value || "").trim().replace(/\/$/, "");
  return path.replace(/\/media$/i, "") || path;
}

function handleStorageRefresh(event) {
  if (event.key === STORAGE_KEY && event.newValue) {
    try {
      const refreshedState = normalizeState(JSON.parse(event.newValue));
      if (mode === "notes" && document.activeElement?.matches("[data-speaker-note-editor='true']")) {
        state = refreshedState;
        pendingSpeakerNoteEdits.forEach((value, elementId) => {
          const element = state.elements.find((item) => item.id === elementId);
          if (element) {
            element.notes = value;
          }
        });
        return;
      }

      state = refreshedState;
      if (mode === "presentation") {
        renderPresentation();
      } else if (mode === "notes") {
        renderNotesView(false);
      } else if (mode === "editor") {
        reconcileSelection();
        syncEditorNoteField();
      }
    } catch (error) {
      return;
    }
    return;
  }

  if (mode === "notes" && event.key === PRESENTATION_PROGRESS_KEY) {
    syncNotesProgress(true);
    return;
  }

  if (mode === "presentation" && event.key === PRESENTATION_COMMAND_KEY && event.newValue) {
    try {
      const command = JSON.parse(event.newValue);
      scrollPresentationToFocus(command);
    } catch (error) {
      return;
    }
    return;
  }

  if (mode === "notes" && event.key === NOTES_FONT_SIZE_KEY) {
    applyNotesFontSize(event.newValue);
  }
}

function syncEditorNoteField() {
  const input = document.querySelector("[data-field-id='selection-notes']");
  if (!(input instanceof HTMLTextAreaElement) || document.activeElement === input) {
    return;
  }

  const selectedElement = getSelectedElement();
  input.value = selectedElement?.notes || "";
  input.rows = Math.max(4, input.value.split("\n").length + 1);
}

function persistAndRender(refreshSelection = false) {
  renderEditor(refreshSelection);
}

function persistState(options = {}) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  if (mode === "editor" && options.recordHistory !== false) {
    recordHistorySnapshot();
  }
}

function initializeHistory() {
  historyEntries = [JSON.stringify(state)];
  historyIndex = 0;
}

function recordHistorySnapshot() {
  if (isRestoringHistory) {
    return;
  }

  const snapshot = JSON.stringify(state);
  if (historyEntries[historyIndex] === snapshot) {
    return;
  }

  historyEntries = historyEntries.slice(0, historyIndex + 1);
  historyEntries.push(snapshot);

  if (historyEntries.length > HISTORY_LIMIT) {
    historyEntries.shift();
  }

  historyIndex = historyEntries.length - 1;
}

function undoHistory() {
  if (historyIndex <= 0) {
    setStatus("Aucune action precedente a annuler.");
    return;
  }

  applyHistoryIndex(historyIndex - 1);
  setStatus("Annulation.");
}

function redoHistory() {
  if (historyIndex >= historyEntries.length - 1) {
    setStatus("Aucune action a retablir.");
    return;
  }

  applyHistoryIndex(historyIndex + 1);
  setStatus("Action retablie.");
}

function applyHistoryIndex(nextIndex) {
  const snapshot = historyEntries[nextIndex];
  if (!snapshot) {
    return;
  }

  isRestoringHistory = true;
  state = normalizeState(JSON.parse(snapshot));
  historyIndex = nextIndex;
  editingElementId = null;
  cropModeElementId = null;
  activeGuides = [];
  hideCanvasContextMenu();
  reconcileSelection();
  if (!getSelectedElements().length) {
    setSingleSelection(state.elements[0]?.id ?? null);
  }
  renderEditorInternal(true, { persist: true, recordHistory: false });
  isRestoringHistory = false;
}

async function loadMediaLibrary() {
  if (mode !== "editor" || !elements.mediaLibrary) {
    return;
  }

  elements.mediaLibrary.innerHTML = '<p class="status-text">Chargement des medias...</p>';

  try {
    const params = new URLSearchParams();
    const coursePath = state.meta.courseFolder?.path?.trim();
    if (coursePath) {
      params.set("coursePath", coursePath);
    }

    const requestUrl = params.size ? `/api/media?${params.toString()}` : "/api/media";
    const response = await fetch(requestUrl, { cache: "no-store" });
    if (!response.ok) {
      throw new Error("media-fetch-failed");
    }

    const payload = await response.json();
    mediaLibrarySource = payload.source || "media/";
    mediaLibrary = Array.isArray(payload.items) ? payload.items : [];
    renderMediaLibrary();
    if (getSelectedElement()?.type === "file" && !elements.selectionPanel.contains(document.activeElement)) {
      renderSelectionPanel();
    }
    setStatus(`${mediaLibrary.length} media(s) detecte(s) dans ${mediaLibrarySource}.`);
  } catch (error) {
    mediaLibrarySource = "media/";
    mediaLibrary = [];
    elements.mediaLibrary.innerHTML =
      '<p class="status-text">Impossible de charger la bibliotheque media. Verifie le chemin du dossier de cours et le serveur.</p>';
    setStatus("Bibliotheque media indisponible pour l instant.");
  }
}

function loadState() {
  try {
    if (window.__EXPORTED_COURSE_STATE__) {
      return normalizeState(structuredClone(window.__EXPORTED_COURSE_STATE__));
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createEmptyState();
    }
    return normalizeState(JSON.parse(raw));
  } catch (error) {
    return createEmptyState();
  }
}

function normalizeState(raw) {
  const incoming = raw && typeof raw === "object" ? raw : {};
  const meta = incoming.meta && typeof incoming.meta === "object" ? incoming.meta : {};
  const elementsRaw = Array.isArray(incoming.elements) ? incoming.elements : [];

  return {
    meta: {
      title: meta.title || DEFAULT_META.meta.title,
      subtitle: meta.subtitle || DEFAULT_META.meta.subtitle,
      courseFolder: {
        name: meta.courseFolder?.name || DEFAULT_META.meta.courseFolder.name,
        path: meta.courseFolder?.path || DEFAULT_META.meta.courseFolder.path,
      },
      pageWidth: clampNumber(meta.pageWidth, 640, 1920, DEFAULT_META.meta.pageWidth),
      pageHeight: clampNumber(
        meta.pageHeight,
        MIN_PAGE_HEIGHT,
        Number.POSITIVE_INFINITY,
        DEFAULT_META.meta.pageHeight,
      ),
      responsiveMode: meta.responsiveMode === "reading" ? "reading" : DEFAULT_META.meta.responsiveMode,
      readingWidth: clampNumber(meta.readingWidth, 900, 2400, DEFAULT_META.meta.readingWidth),
      background: meta.background || DEFAULT_META.meta.background,
      foreground: meta.foreground || DEFAULT_META.meta.foreground,
      accent: meta.accent || DEFAULT_META.meta.accent,
      surface: meta.surface || DEFAULT_META.meta.surface,
    },
    elements: elementsRaw.map(normalizeElement),
  };
}

function normalizeElement(raw) {
  const element = raw && typeof raw === "object" ? raw : {};
  const type = ["title", "text", "caption", "image", "shape", "gallery", "video", "audio", "embed", "file"].includes(element.type)
    ? element.type
    : "text";
  const elementDefaults = createElement(type);
  const isLine = type === "shape" && normalizeShapeKind(element.shapeKind) === "line";

  return {
    ...elementDefaults,
    ...element,
    id: element.id || crypto.randomUUID(),
    groupId: typeof element.groupId === "string" && element.groupId.trim() ? element.groupId : null,
    type,
    x: clampNumber(element.x, 0, Number.POSITIVE_INFINITY, 0),
    y: clampNumber(element.y, 0, Number.POSITIVE_INFINITY, 0),
    width: clampNumber(element.width, 40, isLine ? Number.POSITIVE_INFINITY : 3000, elementDefaults.width || 320),
    height: TEXT_TYPES.has(type)
      ? undefined
      : clampNumber(element.height, 40, isLine ? Number.POSITIVE_INFINITY : 3000, elementDefaults.height || 320),
    notes: typeof element.notes === "string" ? normalizeEditableText(element.notes) : "",
    linkUrl: typeof element.linkUrl === "string" ? element.linkUrl.trim() : "",
    linkNewTab: element.linkNewTab !== false,
    cropEnabled: type === "image" ? Boolean(element.cropEnabled) : undefined,
    cropZoom: type === "image" ? clampNumber(element.cropZoom, 100, 400, 100) : undefined,
    cropX: type === "image" ? clampNumber(element.cropX, -50, 50, 0) : undefined,
    cropY: type === "image" ? clampNumber(element.cropY, -50, 50, 0) : undefined,
    rotation: type === "image" ? clampNumber(element.rotation, -180, 180, 0) : undefined,
    mirrorX: type === "image" ? Boolean(element.mirrorX) : undefined,
    mirrorY: type === "image" ? Boolean(element.mirrorY) : undefined,
    opacity: type === "image" || type === "shape" ? clampNumber(element.opacity, 0, 100, 100) : undefined,
    items: type === "gallery" ? normalizeGalleryItems(element.items) : undefined,
    caption: typeof element.caption === "string" ? element.caption : elementDefaults.caption,
    fileLabel: type === "file" && typeof element.fileLabel === "string" ? element.fileLabel : elementDefaults.fileLabel,
    fontFamily: TEXT_TYPES.has(type) ? normalizeTextFontFamily(element.fontFamily) : undefined,
    letterSpacing: TEXT_TYPES.has(type)
      ? normalizeLetterSpacing(element.letterSpacing, type, element.fontFamily)
      : undefined,
    textCase: TEXT_TYPES.has(type)
      ? normalizeTextCase(element.textCase, defaultTextCaseFor(type))
      : undefined,
    textAlign: TEXT_TYPES.has(type)
      ? normalizeTextAlign(element.textAlign, elementDefaults.textAlign || defaultTextAlignFor(type))
      : undefined,
    lineHeight: TEXT_TYPES.has(type)
      ? clampFloat(element.lineHeight, 0.7, 3, elementDefaults.lineHeight || defaultLineHeightFor(type))
      : undefined,
    shapeKind: type === "shape" ? normalizeShapeKind(element.shapeKind) : undefined,
    strokeEnabled: type === "shape" ? element.strokeEnabled !== false : undefined,
    strokeWidth: type === "shape" ? clampNumber(element.strokeWidth, 0, 64, elementDefaults.strokeWidth || 2) : undefined,
    strokeColor: type === "shape" ? normalizeColorValue(element.strokeColor, elementDefaults.strokeColor) : undefined,
    fillEnabled: type === "shape" ? element.fillEnabled !== false : undefined,
    fillColor: type === "shape" ? normalizeColorValue(element.fillColor, elementDefaults.fillColor) : undefined,
    lineDirection: type === "shape" ? normalizeLineDirection(element.lineDirection) : undefined,
    lineStyle: type === "shape" ? normalizeLineStyle(element.lineStyle) : undefined,
    lineStart: type === "shape" ? normalizeLineEnd(element.lineStart) : undefined,
    lineEnd: type === "shape" ? normalizeLineEnd(element.lineEnd, elementDefaults.lineEnd) : undefined,
    lineStartX: type === "shape" ? normalizeOptionalPercent(element.lineStartX) : undefined,
    lineStartY: type === "shape" ? normalizeOptionalPercent(element.lineStartY) : undefined,
    lineEndX: type === "shape" ? normalizeOptionalPercent(element.lineEndX) : undefined,
    lineEndY: type === "shape" ? normalizeOptionalPercent(element.lineEndY) : undefined,
    columns: type === "gallery" ? clampNumber(element.columns, 1, 6, 3) : undefined,
    gap: type === "gallery" ? clampNumber(element.gap, 0, 64, 12) : undefined,
    playOnView: Boolean(element.playOnView),
    z: clampNumber(element.z, 1, 9999, 1),
  };
}

function syncMediaPlaybackInView() {
  if (!elements.pageCanvas) {
    return;
  }

  const viewport = getMediaViewportElement();
  if (!viewport) {
    return;
  }

  const viewportRect = viewport.getBoundingClientRect();
  const videos = [...elements.pageCanvas.querySelectorAll("video[data-play-on-view='true']")];

  videos.forEach((video) => {
    const rect = video.getBoundingClientRect();
    const horizontalVisible = Math.max(0, Math.min(rect.right, viewportRect.right) - Math.max(rect.left, viewportRect.left));
    const verticalVisible = Math.max(0, Math.min(rect.bottom, viewportRect.bottom) - Math.max(rect.top, viewportRect.top));
    const visibleArea = horizontalVisible * verticalVisible;
    const totalArea = Math.max(1, rect.width * rect.height);
    const isVisibleEnough = visibleArea / totalArea >= 0.24;

    if (isVisibleEnough) {
      if (video.dataset.inViewActive !== "true") {
        video.dataset.inViewActive = "true";
        try {
          video.currentTime = 0;
        } catch (error) {
          // Some streams may not allow a manual rewind before metadata is ready.
        }
      }

      const playPromise = video.play?.();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
      return;
    }

    if (video.dataset.inViewActive === "true") {
      video.dataset.inViewActive = "false";
      video.pause?.();
    }
  });
}

function ensureCanvasContextMenu() {
  let menu = document.querySelector(".canvas-context-menu");
  if (menu) {
    return menu;
  }

  menu = document.createElement("div");
  menu.className = "canvas-context-menu";
  menu.innerHTML = `
    <button type="button" data-context-action="duplicate">Dupliquer</button>
    <button type="button" data-context-action="delete">Supprimer</button>
    <button type="button" data-context-action="front">Mettre devant</button>
    <button type="button" data-context-action="back">Mettre derriere</button>
    <button type="button" data-context-action="center-x">Centrer H</button>
    <button type="button" data-context-action="center-y">Centrer V</button>
    <button type="button" data-context-action="center-both">Centrer page</button>
  `;

  menu.addEventListener("click", (event) => {
    const button = event.target.closest("[data-context-action]");
    if (!button) {
      return;
    }

    const action = button.dataset.contextAction;
    if (action === "duplicate") {
      duplicateSelectedElements();
    } else if (action === "delete") {
      deleteSelectedElement();
    } else if (action === "front") {
      changeSelectedZ(1);
    } else if (action === "back") {
      changeSelectedZ(-1);
    } else if (action === "center-x") {
      centerSelectedElements("x");
    } else if (action === "center-y") {
      centerSelectedElements("y");
    } else if (action === "center-both") {
      centerSelectedElements("both");
    }

    hideCanvasContextMenu();
  });

  document.body.append(menu);
  return menu;
}

function showCanvasContextMenu(clientX, clientY) {
  const menu = ensureCanvasContextMenu();
  menu.classList.add("is-visible");
  menu.style.left = "0px";
  menu.style.top = "0px";

  const rect = menu.getBoundingClientRect();
  const maxLeft = Math.max(8, window.innerWidth - rect.width - 8);
  const maxTop = Math.max(8, window.innerHeight - rect.height - 8);
  menu.style.left = `${Math.min(clientX, maxLeft)}px`;
  menu.style.top = `${Math.min(clientY, maxTop)}px`;
}

function hideCanvasContextMenu() {
  const menu = document.querySelector(".canvas-context-menu");
  menu?.classList.remove("is-visible");
}

function getMediaViewportElement() {
  if (mode === "editor") {
    return elements.workspaceScroll;
  }

  if (mode === "presentation") {
    return elements.presentationShell;
  }

  return null;
}

function applySidebarPreference() {
  if (mode !== "editor") {
    return;
  }

  const width = clampNumber(localStorage.getItem(SIDEBAR_WIDTH_KEY), 260, 720, 360);
  setSidebarWidth(width);

  const pref = localStorage.getItem(SIDEBAR_KEY);
  if (pref === "collapsed") {
    document.body.classList.add("sidebar-collapsed");
  }
  syncSidebarButtons();
}

function syncSidebarButtons() {
  if (mode !== "editor") {
    return;
  }

  const collapsed = document.body.classList.contains("sidebar-collapsed");
  elements.showSidebar.classList.toggle("is-hidden", !collapsed);
}

function getSidebarWidth() {
  const computed = getComputedStyle(document.documentElement).getPropertyValue("--sidebar-width").trim();
  return clampNumber(computed.replace("px", ""), 260, 720, 360);
}

function setSidebarWidth(width) {
  const safeWidth = clampNumber(width, 260, 720, 360);
  document.documentElement.style.setProperty("--sidebar-width", `${safeWidth}px`);
  localStorage.setItem(SIDEBAR_WIDTH_KEY, String(safeWidth));
}

function resolveEmbedData(element) {
  if (element.embedMode === "iframe") {
    const src = extractIframeSrc(element.iframeCode || "");
    if (src) {
      return { type: "iframe", src };
    }
    return { type: "fallback" };
  }

  const src = toEmbedUrl(element.url || "");
  if (isTrustedEmbedUrl(src)) {
    return { type: "iframe", src };
  }

  return { type: "fallback" };
}

function resolveVideoSourceData(value) {
  const src = String(value || "").trim();
  if (!src) {
    return { type: "video", src: "" };
  }

  const embedSrc = toVideoEmbedUrl(src);
  if (isTrustedVideoEmbedUrl(embedSrc)) {
    return { type: "iframe", src: embedSrc };
  }

  return { type: "video", src };
}

function toVideoEmbedUrl(value) {
  const url = toEmbedUrl(value);
  if (url !== String(value || "").trim()) {
    return url;
  }

  const raw = String(value || "").trim();
  if (!raw) {
    return "";
  }

  try {
    const parsed = new URL(raw);

    if (parsed.hostname.includes("drive.google.com") || parsed.hostname.includes("docs.google.com")) {
      const pathMatch = parsed.pathname.match(/\/file\/d\/([^/]+)/);
      const fileId = pathMatch?.[1] || parsed.searchParams.get("id");
      if (fileId) {
        return `https://drive.google.com/file/d/${fileId}/preview`;
      }
    }
  } catch (error) {
    return raw;
  }

  return raw;
}

function toEmbedUrl(value) {
  const url = String(value || "").trim();
  if (!url) {
    return "";
  }

  const youtubeVideoId = extractYouTubeVideoId(url);
  if (youtubeVideoId) {
    return `https://www.youtube.com/embed/${youtubeVideoId}`;
  }

  const peerTubeEmbedUrl = extractPeerTubeEmbedUrl(url);
  if (peerTubeEmbedUrl) {
    return peerTubeEmbedUrl;
  }

  if (url.includes("vimeo.com/") && !url.includes("player.vimeo.com/video/")) {
    try {
      const parsed = new URL(url);
      const videoId = parsed.pathname.split("/").filter(Boolean).pop();
      if (videoId) {
        return `https://player.vimeo.com/video/${videoId}`;
      }
    } catch (error) {
      return url;
    }
  }

  return url;
}

function extractYouTubeVideoId(value) {
  const raw = String(value || "").trim();
  if (!raw) {
    return "";
  }

  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) {
    return raw;
  }

  try {
    const parsed = new URL(raw);
    const hostname = parsed.hostname.replace(/^www\./, "").replace(/^m\./, "");

    if (hostname === "youtu.be") {
      return parsed.pathname.split("/").filter(Boolean)[0] || "";
    }

    if (hostname === "youtube.com" || hostname.endsWith(".youtube.com")) {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v") || "";
      }

      const pathParts = parsed.pathname.split("/").filter(Boolean);
      const embedIndex = pathParts.findIndex((part) => ["embed", "shorts", "live"].includes(part));
      if (embedIndex >= 0) {
        return pathParts[embedIndex + 1] || "";
      }
    }
  } catch (error) {
    return "";
  }

  return "";
}

function extractPeerTubeEmbedUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) {
    return "";
  }

  try {
    const parsed = new URL(raw);
    const pathParts = parsed.pathname.split("/").filter(Boolean);
    if (!pathParts.length) {
      return "";
    }

    if (pathParts[0] === "videos" && pathParts[1] === "embed" && pathParts[2]) {
      return `${parsed.origin}/videos/embed/${pathParts[2]}`;
    }

    if (pathParts[0] === "w" && pathParts[1]) {
      return `${parsed.origin}/videos/embed/${pathParts[1]}`;
    }

    if (pathParts[0] === "videos" && pathParts[1] === "watch" && pathParts[2]) {
      return `${parsed.origin}/videos/embed/${pathParts[2]}`;
    }
  } catch (error) {
    return "";
  }

  return "";
}

function extractIframeSrc(code) {
  return String(code || "").match(/<iframe[^>]+src=["']([^"']+)["']/i)?.[1] || "";
}

function isTrustedEmbedUrl(url) {
  if (!url) {
    return false;
  }

  if (
    (/^(?:\.\/|\/)?media\//i.test(url) && isPdfEmbedSource(url)) ||
    url.includes("/api/media-file?") ||
    url.includes("kind=pdf")
  ) {
    return true;
  }

  return (
    url.includes("youtube.com/embed/") ||
    url.includes("youtube-nocookie.com/embed/") ||
    url.includes("player.vimeo.com/video/") ||
    url.includes("/videos/embed/") ||
    url.includes("docs.google.com/") ||
    url.includes("figma.com/embed") ||
    url.includes("canva.com/design/")
  );
}

function isPdfEmbedSource(source) {
  try {
    const url = new URL(source, window.location.href);
    return /\.pdf$/i.test(url.pathname) || (
      url.origin === window.location.origin &&
      url.pathname === "/api/media-file" &&
      (url.searchParams.get("kind") === "pdf" || /\.pdf$/i.test(url.searchParams.get("file") || ""))
    );
  } catch {
    return false;
  }
}

function isTrustedVideoEmbedUrl(url) {
  if (!url) {
    return false;
  }

  return (
    url.includes("youtube.com/embed/") ||
    url.includes("youtube-nocookie.com/embed/") ||
    url.includes("player.vimeo.com/video/") ||
    url.includes("/videos/embed/") ||
    url.includes("drive.google.com/file/d/") ||
    url.includes("docs.google.com/")
  );
}

function normalizeHyperlink(value) {
  const raw = String(value || "").trim();
  if (!raw) {
    return "";
  }

  if (
    /^(https?:|mailto:|tel:)/i.test(raw) ||
    raw.startsWith("#") ||
    raw.startsWith("/") ||
    raw.startsWith("./") ||
    raw.startsWith("../")
  ) {
    return raw;
  }

  if (/^(?:www\.)?[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(?:[/:?#].*)?$/i.test(raw)) {
    return `https://${raw}`;
  }

  return "";
}

function defaultFontSizeFor(type) {
  return { title: 72, text: 28, caption: 16 }[type] || 28;
}

function normalizeTextFontFamily(value) {
  return TEXT_FONT_OPTIONS.some((option) => option.value === value) ? value : "default";
}

function getTextFontStack(value, type) {
  const fontStacks = {
    "format-1452": '"Format1452", "Abordage", sans-serif',
    "jetbrains-medium": '"JetBrainsMonoMedium", "Abordage", monospace',
    "jetbrains-thin": '"JetBrainsMonoThin", "Abordage", monospace',
    "jetbrains-thin-italic": '"JetBrainsMonoThinItalic", "Abordage", monospace',
    abordage: '"Abordage", "CirrusCumulus", sans-serif',
    "cirrus-cumulus": '"CirrusCumulus", "Abordage", sans-serif',
    avara: '"Avara", "Abordage", serif',
  };
  const normalizedValue = normalizeTextFontFamily(value);
  if (normalizedValue !== "default") {
    return fontStacks[normalizedValue];
  }

  if (type === "title") {
    return '"JetBrainsMonoMedium", "Abordage", "CirrusCumulus", "Avara", monospace';
  }
  if (type === "caption") {
    return '"JetBrainsMonoThinItalic", "Abordage", "CirrusCumulus", "Avara", monospace';
  }
  return '"JetBrainsMonoThin", "Abordage", "CirrusCumulus", "Avara", monospace';
}

function defaultLetterSpacingFor(type, fontFamily) {
  if (normalizeTextFontFamily(fontFamily) === "format-1452") {
    return 0.02;
  }
  return type === "title" ? -0.08 : 0;
}

function normalizeLetterSpacing(value, type, fontFamily) {
  return clampFloat(value, -0.2, 0.5, defaultLetterSpacingFor(type, fontFamily), 3);
}

function defaultTextCaseFor(type) {
  return type === "title" ? "uppercase" : "none";
}

function normalizeTextCase(value, fallback = "none") {
  return TEXT_CASE_OPTIONS.some((option) => option.value === value) ? value : fallback;
}

function defaultTextAlignFor(type) {
  return { title: "left", text: "left", caption: "left" }[type] || "left";
}

function defaultLineHeightFor(type) {
  return { title: 0.92, text: 1.45, caption: 1.4 }[type] || 1.4;
}

function normalizeTextAlign(value, fallback = "left") {
  return ["left", "center", "right", "justify"].includes(value) ? value : fallback;
}

function normalizeShapeKind(value) {
  return SHAPE_KIND_OPTIONS.some((option) => option.value === value) ? value : "rectangle";
}

function normalizeLineDirection(value) {
  return LINE_DIRECTION_OPTIONS.some((option) => option.value === value) ? value : "horizontal";
}

function normalizeLineStyle(value) {
  return LINE_STYLE_OPTIONS.some((option) => option.value === value) ? value : "solid";
}

function normalizeLineEnd(value, fallback = "none") {
  return LINE_END_OPTIONS.some((option) => option.value === value) ? value : fallback;
}

function normalizeOptionalPercent(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  return clampFloat(value, 0, 100, null);
}

function normalizeColorValue(value, fallback = "#ffffff") {
  return /^#[0-9a-f]{6}$/i.test(String(value || "").trim()) ? String(value).trim() : fallback;
}

function focusEditableElement(elementId) {
  const editable = [...elements.pageCanvas.querySelectorAll("[data-element-id]")]
    .find((node) => node.dataset.elementId === elementId)
    ?.querySelector("[data-inline-editor='true']");
  if (!editable) {
    return;
  }

  editable.focus({ preventScroll: true });
  placeCaretAtEnd(editable);
}

function placeCaretAtEnd(node) {
  const selection = window.getSelection();
  if (!selection) {
    return;
  }

  const range = document.createRange();
  range.selectNodeContents(node);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}

function normalizeEditableText(value) {
  return String(value || "").replace(/\r/g, "").replace(/\u00A0/g, " ").replace(/\n{3,}/g, "\n\n");
}

function buildMediaThumb(item) {
  if (item.type === "image") {
    return `<img data-media-thumb-src="${escapeHtml(item.webPath || item.path)}" alt="${escapeHtml(item.name)}" loading="lazy" decoding="async" />`;
  }

  if (item.type === "video") {
    if (item.thumbnailPath) {
      return `<img data-media-thumb-src="${escapeHtml(item.thumbnailPath)}" alt="Apercu de ${escapeHtml(item.name)}" loading="lazy" decoding="async" />`;
    }
    return `<video data-media-thumb-src="${escapeHtml(item.webPath || item.path)}" muted playsinline preload="none"></video>`;
  }

  if (item.type === "audio") {
    return "audio";
  }

  if (item.type === "pdf") {
    return "pdf";
  }

  return "fichier";
}

function normalizeGalleryItems(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .filter((item) => item && typeof item === "object" && item.src)
    .map((item) => ({
      src: String(item.src),
      alt: String(item.alt || ""),
      name: String(item.name || ""),
    }));
}

function insertMediaItem(item, position = null) {
  const element = createElementFromMedia(item, position);
  if (!element) {
    setStatus(`Le type ${item.type} n est pas encore pris en charge automatiquement.`);
    return;
  }

  state.elements.push(element);
  setSingleSelection(element.id);
  setStatus(`${item.name} ajoute sur la page.`);
  renderEditor(true);
}

function addImageToGallery(gallery, item) {
  if (!gallery || gallery.type !== "gallery" || item.type !== "image") {
    return;
  }

  const items = Array.isArray(gallery.items) ? gallery.items.slice() : [];
  items.push({
    src: item.webPath || item.path,
    alt: item.name || "",
    name: item.name || "",
  });
  gallery.items = items;
}

function bindImageOverviewTrigger(node, src, alt = "", context = null) {
  if (!node || !src) {
    return;
  }

  node.dataset.imageOverview = src;
  if (context?.galleryElementId) {
    node.dataset.galleryElementId = context.galleryElementId;
  }
  if (Number.isFinite(context?.galleryIndex)) {
    node.dataset.galleryIndex = String(context.galleryIndex);
  }

  if (mode === "presentation") {
    node.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openImageOverview(src, alt, context);
    });
    return;
  }

  node.addEventListener("dblclick", (event) => {
    event.preventDefault();
    event.stopPropagation();
    openImageOverview(src, alt, context);
  });
}

async function fitImageFrameToContent(element) {
  if (!element || element.type !== "image" || !element.src) {
    setStatus("Aucune image exploitable pour ajuster le cadre.");
    return false;
  }

  try {
    const { width: sourceWidth, height: sourceHeight } = await loadImageDimensions(element.src);
    if (!sourceWidth || !sourceHeight) {
      setStatus("Impossible de lire les dimensions de l image.");
      return false;
    }

    const imageAspect = sourceWidth / sourceHeight;
    const frameWidth = Math.max(1, getElementWidth(element));
    const frameHeight = Math.max(1, getElementHeight(element));
    const frameAspect = frameWidth / frameHeight;

    if (Math.abs(frameAspect - imageAspect) < 0.0001) {
      return true;
    }

    if (frameAspect > imageAspect) {
      element.width = clampNumber(
        Math.round(frameHeight * imageAspect),
        40,
        3000,
        element.width,
      );
    } else {
      element.height = clampNumber(
        Math.round(frameWidth / imageAspect),
        40,
        3000,
        element.height,
      );
    }

    const maxX = Math.max(0, state.meta.pageWidth - getElementWidth(element));
    const maxY = Math.max(0, state.meta.pageHeight - getElementHeight(element));
    element.x = clampNumber(element.x, 0, maxX, element.x);
    element.y = clampNumber(element.y, 0, maxY, element.y);
    return true;
  } catch (error) {
    setStatus("Impossible de charger l image pour ajuster le cadre.");
    return false;
  }
}

function loadImageDimensions(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      resolve({
        width: image.naturalWidth || image.width || 0,
        height: image.naturalHeight || image.height || 0,
      });
    };
    image.onerror = () => reject(new Error("image-load-failed"));
    image.src = src;
  });
}

function createElementFromMedia(item, position = null) {
  if (item.type === "file") {
    return {
      ...createElement("file", position || getViewportInsertionPointForType("file")),
      name: item.name,
      src: item.webPath || item.path,
    };
  }

  if (item.type === "image") {
    const basePosition = position || getViewportInsertionPoint(520, 360) || {
      x: 120 + state.elements.length * 24,
      y: 140 + state.elements.length * 24,
    };
    return {
      ...createElement("image"),
      name: item.name,
      src: item.webPath || item.path,
      x: clampNumber(basePosition.x, 0, Number.POSITIVE_INFINITY, 120),
      y: clampNumber(basePosition.y, 0, Number.POSITIVE_INFINITY, 120),
    };
  }

  if (item.type === "video") {
    const basePosition = position || getViewportInsertionPoint(520, 320) || {
      x: 120 + state.elements.length * 24,
      y: 140 + state.elements.length * 24,
    };
    return {
      ...createElement("video"),
      name: item.name,
      src: item.webPath || item.path,
      x: clampNumber(basePosition.x, 0, Number.POSITIVE_INFINITY, 120),
      y: clampNumber(basePosition.y, 0, Number.POSITIVE_INFINITY, 120),
    };
  }

  if (item.type === "audio") {
    const basePosition = position || getViewportInsertionPoint(420, 84) || {
      x: 120 + state.elements.length * 24,
      y: 140 + state.elements.length * 24,
    };
    return {
      ...createElement("audio"),
      name: item.name,
      src: item.webPath || item.path,
      x: clampNumber(basePosition.x, 0, Number.POSITIVE_INFINITY, 120),
      y: clampNumber(basePosition.y, 0, Number.POSITIVE_INFINITY, 120),
    };
  }

  if (item.type === "pdf") {
    const basePosition = position || getViewportInsertionPoint(720, 960) || {
      x: 120 + state.elements.length * 24,
      y: 140 + state.elements.length * 24,
    };
    return {
      ...createElement("embed"),
      name: item.name,
      url: item.webPath || item.path,
      caption: item.name,
      x: clampNumber(basePosition.x, 0, Number.POSITIVE_INFINITY, 120),
      y: clampNumber(basePosition.y, 0, Number.POSITIVE_INFINITY, 120),
      width: 720,
      height: 960,
    };
  }

  return null;
}

function openImageOverviewFromTarget(targetNode) {
  const imageNode = targetNode.closest("[data-image-overview]");
  const src = imageNode?.dataset.imageOverview;
  if (!src) {
    return false;
  }

  const galleryElementId = imageNode.dataset.galleryElementId || "";
  const galleryIndex = Number.parseInt(imageNode.dataset.galleryIndex || "", 10);

  openImageOverview(src, imageNode.getAttribute("alt") || "", {
    galleryElementId: galleryElementId || null,
    galleryIndex: Number.isFinite(galleryIndex) ? galleryIndex : null,
  });
  return true;
}

function openImageOverview(src, alt = "", context = null) {
  const overlay = ensureImageOverviewOverlay();
  const image = overlay.querySelector("[data-overview-image]");
  const caption = overlay.querySelector("[data-overview-caption]");
  const prevButton = overlay.querySelector("[data-overview-prev]");
  const nextButton = overlay.querySelector("[data-overview-next]");

  if (!(image instanceof HTMLImageElement) || !caption) {
    return;
  }

  image.src = src;
  image.alt = alt;
  activeImageOverviewContext = normalizeImageOverviewContext(context);
  caption.textContent = getImageOverviewCaptionText(alt, activeImageOverviewContext);
  updateImageOverviewNavigation(prevButton, nextButton);
  overlay.classList.add("is-visible");
  document.body.classList.add("image-overview-open");
}

function closeImageOverview() {
  const overlay = document.querySelector("[data-image-overview-overlay]");
  if (!overlay) {
    return;
  }

  overlay.classList.remove("is-visible");
  document.body.classList.remove("image-overview-open");
  activeImageOverviewContext = null;
}

function ensureImageOverviewOverlay() {
  let overlay = document.querySelector("[data-image-overview-overlay]");
  if (overlay) {
    return overlay;
  }

  overlay = document.createElement("div");
  overlay.className = "image-overview";
  overlay.dataset.imageOverviewOverlay = "true";
  overlay.innerHTML = `
    <button type="button" class="image-overview__close" aria-label="Fermer l'aperçu">x</button>
    <div class="image-overview__stage">
      <button type="button" class="image-overview__nav image-overview__nav--prev" data-overview-prev aria-label="Image précédente">‹</button>
      <img data-overview-image src="" alt="" />
      <button type="button" class="image-overview__nav image-overview__nav--next" data-overview-next aria-label="Image suivante">›</button>
      <div class="image-overview__caption" data-overview-caption></div>
    </div>
  `;

  overlay.addEventListener("click", (event) => {
    if (event.target.closest("[data-overview-prev]")) {
      stepImageOverview(-1);
      return;
    }

    if (event.target.closest("[data-overview-next]")) {
      stepImageOverview(1);
      return;
    }

    if (event.target.closest("[data-overview-image]")) {
      return;
    }

    closeImageOverview();
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeImageOverview();
      return;
    }

    const overlayNode = document.querySelector("[data-image-overview-overlay]");
    if (!overlayNode?.classList.contains("is-visible")) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepImageOverview(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepImageOverview(1);
    }
  });

  document.body.append(overlay);
  return overlay;
}

function normalizeImageOverviewContext(context) {
  if (!context?.galleryElementId || !Number.isFinite(context.galleryIndex)) {
    return null;
  }

  return {
    galleryElementId: context.galleryElementId,
    galleryIndex: context.galleryIndex,
  };
}

function getImageOverviewCaptionText(alt, context) {
  if (context?.galleryElementId && Number.isFinite(context.galleryIndex)) {
    return "";
  }

  return alt || "";
}

function getGalleryItemsByElementId(galleryElementId) {
  const gallery = galleryElementId ? getElementById(galleryElementId) : null;
  if (!gallery || gallery.type !== "gallery" || !Array.isArray(gallery.items)) {
    return [];
  }

  return gallery.items;
}

function updateImageOverviewNavigation(prevButton, nextButton) {
  const items = getGalleryItemsByElementId(activeImageOverviewContext?.galleryElementId);
  const hasNavigation = items.length > 1 && Number.isFinite(activeImageOverviewContext?.galleryIndex);

  prevButton?.classList.toggle("is-hidden", !hasNavigation);
  nextButton?.classList.toggle("is-hidden", !hasNavigation);
}

function stepImageOverview(direction) {
  if (!activeImageOverviewContext) {
    return;
  }

  const items = getGalleryItemsByElementId(activeImageOverviewContext.galleryElementId);
  if (items.length <= 1) {
    return;
  }

  const nextIndex =
    (activeImageOverviewContext.galleryIndex + direction + items.length) % items.length;
  const nextItem = items[nextIndex];
  if (!nextItem?.src) {
    return;
  }

  openImageOverview(nextItem.src, nextItem.alt || "", {
    galleryElementId: activeImageOverviewContext.galleryElementId,
    galleryIndex: nextIndex,
  });
}

function projectPointerToCanvas(clientX, clientY) {
  const rect = elements.pageCanvas.getBoundingClientRect();
  return {
    x: clampNumber((clientX - rect.left) / currentScale, 0, Number.POSITIVE_INFINITY, 0),
    y: clampNumber((clientY - rect.top) / currentScale, 0, Number.POSITIVE_INFINITY, 0),
  };
}

function getViewportInsertionPointForType(type) {
  if (type === "title") {
    return getViewportInsertionPoint(860, 140);
  }

  if (type === "text") {
    return getViewportInsertionPoint(440, 180);
  }

  if (type === "caption") {
    return getViewportInsertionPoint(280, 80);
  }

  if (type === "image") {
    return getViewportInsertionPoint(520, 360);
  }

  if (type === "shape") {
    return getViewportInsertionPoint(260, 180);
  }

  if (type === "video") {
    return getViewportInsertionPoint(520, 320);
  }

  if (type === "audio") {
    return getViewportInsertionPoint(420, 84);
  }

  if (type === "file") {
    return getViewportInsertionPoint(360, 80);
  }

  if (type === "embed") {
    return getViewportInsertionPoint(520, 320);
  }

  return getViewportInsertionPoint(420, 160);
}

function getViewportInsertionPoint(elementWidth = 420, elementHeight = 160) {
  if (mode !== "editor" || !elements.workspaceScroll || !currentScale) {
    return null;
  }

  const viewport = getEditorViewport();
  const focus = getEditorPagePoint(viewport.left + viewport.width / 2, viewport.top + viewport.height * 0.36);

  const maxX = Math.max(0, state.meta.pageWidth - elementWidth);
  const maxY = Math.max(0, state.meta.pageHeight - elementHeight);

  return {
    x: clampNumber(focus.x - elementWidth / 2, 0, maxX, 120),
    y: clampNumber(focus.y - elementHeight / 2, 0, maxY, 160),
  };
}

function getVisibleViewportPlacement(elementWidth = 420, elementHeight = 160) {
  if (mode !== "editor" || !elements.workspaceScroll || !currentScale) {
    return {
      x: Math.round(Math.max(0, (state.meta.pageWidth - elementWidth) / 2)),
      y: Math.round(Math.max(0, (state.meta.pageHeight - elementHeight) / 2)),
    };
  }

  const viewport = getEditorViewport();
  const center = getEditorPagePoint(viewport.left + viewport.width / 2, viewport.top + viewport.height / 2);

  const maxX = Math.max(0, state.meta.pageWidth - elementWidth);
  const maxY = Math.max(0, state.meta.pageHeight - elementHeight);

  return {
    x: clampNumber(center.x - elementWidth / 2, 0, maxX, 0),
    y: clampNumber(center.y - elementHeight / 2, 0, maxY, 0),
  };
}

function getElementsWithNotes() {
  return state.elements
    .filter((element) => String(element.notes || "").trim())
    .slice()
    .sort((a, b) => (a.y - b.y) || (a.z - b.z));
}

function describeElementForNotes(element) {
  const sourceText =
    element.content ||
    element.caption ||
    element.name ||
    element.alt ||
    element.src ||
    element.url ||
    element.type;

  return String(sourceText || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 96) || elementLabel(element.type);
}

function getPresentationProgress() {
  try {
    const raw = localStorage.getItem(PRESENTATION_PROGRESS_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (error) {
    return null;
  }
}

function publishPresentationProgress() {
  if (mode !== "presentation" || !elements.presentationShell) {
    return;
  }

  const focusY = clampNumber(
    (elements.presentationShell.scrollTop + elements.presentationShell.clientHeight * 0.5) / currentScale,
    0,
    state.meta.pageHeight,
    0,
  );

  const noteElements = getElementsWithNotes();
  const activeElementId = resolveActiveNoteId(noteElements, focusY);

  localStorage.setItem(
    PRESENTATION_PROGRESS_KEY,
    JSON.stringify({
      source: "presentation",
      commandId: presentationCommandId,
      scrollTop: Math.round(elements.presentationShell.scrollTop),
      scrollRatio: elements.presentationShell.scrollTop /
        Math.max(1, elements.presentationShell.scrollHeight - elements.presentationShell.clientHeight),
      viewportHeight: elements.presentationShell.clientHeight,
      scale: currentScale,
      focusY,
      activeElementId,
      updatedAt: Date.now(),
    }),
  );
}

function scrollPresentationToFocus(command) {
  if (mode !== "presentation" || !elements.presentationShell || !currentScale) {
    return;
  }

  presentationCommandId = command?.commandId || null;
  const maxScrollTop = Math.max(
    0,
    elements.presentationShell.scrollHeight - elements.presentationShell.clientHeight,
  );
  const targetScrollTop = Number.isFinite(command?.scrollRatio)
    ? Math.min(1, Math.max(0, command.scrollRatio)) * maxScrollTop
    : clampNumber(command?.focusY, 0, state.meta.pageHeight, 0) * currentScale -
      elements.presentationShell.clientHeight / 2;

  elements.presentationShell.scrollTo({
    top: clampNumber(targetScrollTop, 0, maxScrollTop, 0),
    behavior: "auto",
  });
  requestAnimationFrame(() => publishPresentationProgress());
}

function publishNotesPreviewCommand() {
  if (mode !== "notes" || !elements.notesPreviewScroll || !notesPreviewScale) {
    return;
  }

  const maxScrollTop = Math.max(
    0,
    elements.notesPreviewScroll.scrollHeight - elements.notesPreviewScroll.clientHeight,
  );
  const scrollRatio = maxScrollTop > 0
    ? elements.notesPreviewScroll.scrollTop / maxScrollTop
    : 0;
  const progress = getPresentationProgress();
  const presentationScale = Number(progress?.scale) > 0 ? Number(progress.scale) : 1;
  const visiblePageHeight = Math.min(
    state.meta.pageHeight,
    (Number(progress?.viewportHeight) || elements.notesPreviewScroll.clientHeight) / presentationScale,
  );
  const focusY = clampNumber(
    visiblePageHeight / 2 + scrollRatio * Math.max(0, state.meta.pageHeight - visiblePageHeight),
    0,
    state.meta.pageHeight,
    0,
  );
  const activeElementId = resolveActiveNoteId(getElementsWithNotes(), focusY);
  setActiveNoteCard(activeElementId, true);

  const commandId = crypto.randomUUID();
  lastNotesPreviewCommandId = commandId;

  localStorage.setItem(
    PRESENTATION_COMMAND_KEY,
    JSON.stringify({
      source: "notes",
      commandId,
      scrollRatio,
      focusY,
      activeElementId,
      updatedAt: Date.now(),
    }),
  );

  syncNotesPreviewToProgress(
    {
      ...progress,
      focusY,
      viewportHeight: progress?.viewportHeight || elements.notesPreviewScroll.clientHeight,
      scale: progress?.scale || 1,
    },
    false,
  );
}

function resolveActiveNoteId(noteElements, focusY) {
  if (!noteElements.length) {
    return null;
  }

  let activeId = noteElements[0].id;
  let closestDistance = Number.POSITIVE_INFINITY;

  noteElements.forEach((element) => {
    const distance = Math.abs(getElementFocusY(element) - focusY);
    const elementHeight = getElementHeight(element);
    const activationDistance = Math.max(160, Math.min(elementHeight / 2, 420));
    if (distance <= activationDistance && distance < closestDistance) {
      closestDistance = distance;
      activeId = element.id;
    }
  });

  return closestDistance < Number.POSITIVE_INFINITY ? activeId : null;
}

function getElementFocusY(element) {
  const defaultHeight = TEXT_TYPES.has(element.type) ? defaultFontSizeFor(element.type) * 1.4 : 180;
  const elementHeight = Number.isFinite(element.height) ? element.height : defaultHeight;
  return element.y + elementHeight / 2;
}

function syncNotesProgress(shouldAutoScroll = true) {
  if (mode !== "notes" || !elements.notesList) {
    return;
  }

  const progress = getPresentationProgress();
  syncNotesPreviewToProgress(progress, progress?.commandId !== lastNotesPreviewCommandId);

  const noteElements = getElementsWithNotes();
  if (!noteElements.length) {
    activePresentationNoteId = null;
    return;
  }

  const activeId = progress?.activeElementId || null;
  setActiveNoteCard(activeId, shouldAutoScroll);
}

function setActiveNoteCard(activeId, shouldAutoScroll = true) {
  const previousActiveId = activePresentationNoteId;
  activePresentationNoteId = activeId;

  const cards = [...elements.notesList.querySelectorAll("[data-note-id]")];
  cards.forEach((card) => {
    card.classList.toggle("is-active", card.dataset.noteId === activeId);
  });

  if (!shouldAutoScroll || !activeId || previousActiveId === activeId) {
    return;
  }

  const activeCard = elements.notesList.querySelector(`[data-note-id="${CSS.escape(activeId)}"]`);
  activeCard?.scrollIntoView({ block: "center", behavior: "smooth" });
}

function syncNotesPreviewToProgress(progress, shouldScroll = true) {
  if (
    !progress ||
    !elements.notesPreviewScroll ||
    !elements.notesPreviewViewport ||
    !notesPreviewScale
  ) {
    return;
  }

  const presentationScale = Number(progress.scale) > 0 ? Number(progress.scale) : 1;
  const visiblePageHeight = clampNumber(
    Number(progress.viewportHeight) / presentationScale,
    1,
    state.meta.pageHeight,
    Math.min(state.meta.pageHeight, 800),
  );
  const focusY = clampNumber(progress.focusY, 0, state.meta.pageHeight, 0);
  const markerHeight = Math.max(18, Math.min(state.meta.pageHeight, visiblePageHeight) * notesPreviewScale);
  const scaledPageHeight = state.meta.pageHeight * notesPreviewScale;
  const markerTop = clampNumber(
    (focusY - visiblePageHeight / 2) * notesPreviewScale,
    0,
    Math.max(0, scaledPageHeight - markerHeight),
    0,
  );

  elements.notesPreviewViewport.style.top = `${markerTop}px`;
  elements.notesPreviewViewport.style.height = `${markerHeight}px`;

  if (!shouldScroll) {
    return;
  }

  const maxScrollTop = Math.max(
    0,
    elements.notesPreviewScroll.scrollHeight - elements.notesPreviewScroll.clientHeight,
  );
  const scrollRatio = Number.isFinite(progress.scrollRatio)
    ? Math.min(1, Math.max(0, progress.scrollRatio))
    : Math.min(1, Math.max(0, (
        focusY - visiblePageHeight / 2
      ) / Math.max(1, state.meta.pageHeight - visiblePageHeight)));

  suppressNotesPreviewScroll = true;
  elements.notesPreviewScroll.scrollTop = clampNumber(scrollRatio * maxScrollTop, 0, maxScrollTop, 0);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      suppressNotesPreviewScroll = false;
    });
  });
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 o";
  }

  const units = ["o", "Ko", "Mo", "Go"];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  const rounded = size >= 10 || unitIndex === 0 ? Math.round(size) : Math.round(size * 10) / 10;
  return `${rounded} ${units[unitIndex]}`;
}

function buildSnapshotFileName() {
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  return `course-${year}-${month}-${day}_${hours}-${minutes}-${seconds}.json`;
}

function buildCourseFileName() {
  const safeTitle = String(state.meta.title || "")
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-")
    .replace(/\s+/g, " ")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 120)
    .trim();
  return `${safeTitle || "course"}.json`;
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, Math.round(number)));
}

function clampFloat(value, min, max, fallback, precision = 2) {
  const number = Number.parseFloat(value);
  if (!Number.isFinite(number)) {
    return fallback;
  }

  const safeNumber = Math.min(max, Math.max(min, number));
  const factor = 10 ** precision;
  return Math.round(safeNumber * factor) / factor;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setStatus(message) {
  if (elements.statusText) {
    elements.statusText.textContent = message;
  }
}
