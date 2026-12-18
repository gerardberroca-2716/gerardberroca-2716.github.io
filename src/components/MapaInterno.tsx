"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MarkerClusterGroup } from "leaflet.markercluster";
import type { FilaBusqueda, Indice, Punto, Tipo } from "@/lib/tipos";
import { cargarBusqueda, cargarIndice, cargarPuntos } from "@/lib/datos";
import { buscar } from "@/lib/buscar";
import { contarFavoritos, useProgreso } from "@/lib/progreso";

type EtiquetaGeo = { nombre: string; x: number; y: number; principal?: boolean };
type GeoEtiquetas = { vista: [number, number, number, number]; etiquetas: EtiquetaGeo[] };

const fmtNum = new Intl.NumberFormat("es-ES", { useGrouping: "always" });
const fmt = (n: number) => fmtNum.format(n);

const ESTILO_ACTIVO = { radius: 5, weight: 1.3, fillOpacity: 0.92, opacity: 0.95 };
const ESTILO_ENCONTRADO = { radius: 5, weight: 1, fillOpacity: 0.16, opacity: 0.45 };
const ESTILO_FAVORITO = { radius: 6, weight: 3, fillOpacity: 0.55, opacity: 1 };

export default function MapaInterno() {
  const [indice, setIndice] = useState<Indice | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activos, setActivos] = useState<Set<string>>(new Set());
  const [soloNoEncontrados, setSoloNoEncontrados] = useState(false);
  const [consulta, setConsulta] = useState("");
  const [filasBusqueda, setFilasBusqueda] = useState<FilaBusqueda[] | null>(null);
  const [seleccionId, setSeleccionId] = useState<string | null>(null);
  const [seleccion, setSeleccion] = useState<{ punto: Punto; tipo: Tipo } | null>(null);
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [modalProgreso, setModalProgreso] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [cargandoKind, setCargandoKind] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [dibujados, setDibujados] = useState(0);
  const [avanceDibujo, setAvanceDibujo] = useState<{ procesados: number; total: number } | null>(null);
  const [indiceResultado, setIndiceResultado] = useState(0);

  const contenedorRef = useRef<HTMLDivElement | null>(null);
  const mapaRef = useRef<L.Map | null>(null);
  const panesListos = useRef(false);
  const renderPuntosRef = useRef<L.Canvas | null>(null);
  const highlightRef = useRef<L.CircleMarker | null>(null);
  const clusterRef = useRef<MarkerClusterGroup<L.CircleMarker> | null>(null);
  const marcadoresRef = useRef<Map<string, L.CircleMarker>>(new Map());
  const puntosRef = useRef<Map<string, Punto>>(new Map());
  const filasRef = useRef<Map<string, Punto[]>>(new Map());
  const kindPorIdRef = useRef<Map<string, string>>(new Map());
  const tiposRef = useRef<Map<string, Tipo>>(new Map());
  const busquedaRef = useRef<FilaBusqueda[] | null>(null);
  const indiceRef = useRef<Indice | null>(null);
  const activosRef = useRef<Set<string>>(new Set());
  const visiblesRef = useRef<Set<string>>(new Set());
  const soloNoEncontradosRef = useRef(false);
  const archivoRef = useRef<HTMLInputElement | null>(null);
  const modalCajaRef = useRef<HTMLDivElement | null>(null);
  const modalBotonRef = useRef<HTMLButtonElement | null>(null);
  const ajustarVistaRef = useRef<(() => void) | null>(null);

  const progreso = useProgreso((s) => s.puntos);
  const marcarEncontrado = useProgreso((s) => s.marcarEncontrado);
  const toggleFavorito = useProgreso((s) => s.toggleFavorito);
  const setNota = useProgreso((s) => s.setNota);
  const exportar = useProgreso((s) => s.exportar);
  const importar = useProgreso((s) => s.importar);
  const resetear = useProgreso((s) => s.resetear);

  const nombresKind = useMemo(() => {
    const r: Record<string, string> = {};
    for (const t of indice?.tipos ?? []) r[t.id] = t.nombre;
    return r;
  }, [indice]);

  const resultados = useMemo(
    () => (filasBusqueda ? buscar(filasBusqueda, consulta, nombresKind, 24) : []),
    [consulta, filasBusqueda, nombresKind],
  );

  const encontrados = useMemo(() => contarEncontradosMemo(progreso), [progreso]);
  const favoritos = useMemo(() => contarFavoritos(progreso), [progreso]);
  const total = indice?.total ?? 0;
  const porcentaje = total ? Math.min(100, Math.round((encontrados / total) * 1000) / 10) : 0;

  // ---------- estilo y filtros de marcadores ----------
  const estiloDe = useCallback(
    (id: string, tipo: Tipo) => {
      const e = useProgreso.getState().puntos[id];
      if (e?.f) return { ...ESTILO_FAVORITO, fillColor: tipo.color, color: "#ffffff" };
      if (e?.e) return { ...ESTILO_ENCONTRADO, fillColor: tipo.color, color: tipo.color };
      return { ...ESTILO_ACTIVO, fillColor: tipo.color, color: tipo.color };
    },
    [],
  );

  const refrescarMarcador = useCallback(
    (id: string) => {
      const marcador = marcadoresRef.current.get(id);
      const punto = puntosRef.current.get(id);
      const kind = kindPorIdRef.current.get(id);
      if (!marcador || !punto || !kind) return;
      const tipo = tiposRef.current.get(kind);
      if (!tipo) return;
      const estilo = estiloDe(id, tipo);
      marcador.setStyle({ radius: estilo.radius, weight: estilo.weight, fillOpacity: estilo.fillOpacity, opacity: estilo.opacity, fillColor: estilo.fillColor, color: estilo.color });
    },
    [estiloDe],
  );

  const sincronizarVisibles = useCallback(() => {
    const cluster = clusterRef.current;
    if (!cluster) return;
    const estado = useProgreso.getState().puntos;
    const soloNoEncontradosAhora = soloNoEncontradosRef.current;
    const visibles = visiblesRef.current;
    const agregar: L.CircleMarker[] = [];
    const quitar: L.CircleMarker[] = [];

    // 1) puntos de categorías activas (solo categorías ya cargadas)
    for (const kind of activosRef.current) {
      const filas = filasRef.current.get(kind);
      if (!filas) continue;
      for (const p of filas) {
        const id = p[0];
        const marcador = marcadoresRef.current.get(id);
        if (!marcador) continue;
        const debeVerse = !(soloNoEncontradosAhora && estado[id]?.e);
        if (debeVerse && !visibles.has(id)) {
          visibles.add(id);
          agregar.push(marcador);
        } else if (!debeVerse && visibles.has(id)) {
          visibles.delete(id);
          quitar.push(marcador);
        }
      }
    }
    // 2) los que ya no pertenecen a ninguna categoría activa
    for (const id of Array.from(visibles)) {
      const kind = kindPorIdRef.current.get(id);
      if (!kind || !activosRef.current.has(kind)) {
        visibles.delete(id);
        const marcador = marcadoresRef.current.get(id);
        if (marcador) quitar.push(marcador);
      }
    }
    if (quitar.length) cluster.removeLayers(quitar);
    if (agregar.length) cluster.addLayers(agregar);
    setDibujados(visibles.size);
  }, []);

  // ---------- selección ----------
  const seleccionar = useCallback(
    (punto: Punto, opciones?: { centrar?: boolean; abrirPanel?: boolean }) => {
      const id = punto[0];
      const mapa = mapaRef.current;
      const kind = kindPorIdRef.current.get(id);
      const tipo = kind ? tiposRef.current.get(kind) : undefined;
      setSeleccionId(id);
      setSeleccion(tipo ? { punto, tipo } : null);
      if (opciones?.abrirPanel !== false) setPanelAbierto(true);
      if (mapa) {
        const latlng: L.LatLngExpression = [punto[2], punto[1]];
        if (opciones?.centrar !== false) {
          const z = Math.max(mapa.getZoom(), 0.5);
          mapa.flyTo(latlng, z, { duration: 0.45 });
        }
        if (!highlightRef.current) {
          highlightRef.current = L.circleMarker(latlng, {
            radius: 13,
            weight: 2.5,
            color: "#ffffff",
            fillColor: "#ffffff",
            fillOpacity: 0.12,
            interactive: false,
            pane: "puntos",
          }).addTo(mapa);
        } else {
          highlightRef.current.setLatLng(latlng);
        }
      }
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("p", id);
        window.history.replaceState(null, "", url.toString());
      }
    },
    [],
  );

  const cerrarSeleccion = useCallback(() => {
    setSeleccionId(null);
    setSeleccion(null);
    if (highlightRef.current) {
      highlightRef.current.remove();
      highlightRef.current = null;
    }
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("p");
      window.history.replaceState(null, "", url.toString());
    }
  }, []);

  // ---------- carga de categorías ----------
  const asegurarPuntos = useCallback(async (kind: string): Promise<Punto[]> => {
    const ya = filasRef.current.get(kind);
    if (ya) return ya;
    const filas = await cargarPuntos(kind);
    filasRef.current.set(kind, filas);
    for (const p of filas) {
      puntosRef.current.set(p[0], p);
      kindPorIdRef.current.set(p[0], kind);
    }
    return filas;
  }, []);

  const crearMarcadores = useCallback(
    (kind: string, filas: Punto[]) => {
      const tipo = tiposRef.current.get(kind);
      const render = renderPuntosRef.current;
      if (!tipo || !render) return;
      for (const p of filas) {
        if (marcadoresRef.current.has(p[0])) continue;
        const e = estiloDe(p[0], tipo);
        const marcador = L.circleMarker([p[2], p[1]], {
          pane: "puntos",
          renderer: render,
          radius: e.radius,
          weight: e.weight,
          fillOpacity: e.fillOpacity,
          opacity: e.opacity,
          fillColor: e.fillColor,
          color: e.color,
          bubblingMouseEvents: false,
        });
        marcador.on("click", () => seleccionar(p));
        marcadoresRef.current.set(p[0], marcador);
      }
    },
    [estiloDe, seleccionar],
  );

  const activarKind = useCallback(
    async (kind: string) => {
      if (!clusterRef.current || !tiposRef.current.get(kind)) return;
      setCargandoKind(kind);
      try {
        const filas = await asegurarPuntos(kind);
        crearMarcadores(kind, filas);
        sincronizarVisibles();
      } finally {
        setCargandoKind(null);
      }
    },
    [asegurarPuntos, crearMarcadores, sincronizarVisibles],
  );

  const alternarKind = useCallback(
    (kind: string) => {
      const actuales = new Set(activosRef.current);
      if (actuales.has(kind)) actuales.delete(kind);
      else {
        actuales.add(kind);
        void activarKind(kind);
      }
      activosRef.current = actuales;
      setActivos(actuales);
      sincronizarVisibles();
    },
    [activarKind, sincronizarVisibles],
  );

  const soloEste = useCallback(
    (kind: string) => {
      const nuevos = new Set([kind]);
      activosRef.current = nuevos;
      setActivos(nuevos);
      sincronizarVisibles();
      void activarKind(kind);
    },
    [activarKind, sincronizarVisibles],
  );

  const mostrarTodo = useCallback(async () => {
    if (!indiceRef.current) return;
    const todos = indiceRef.current.tipos.filter((t) => t.total > 0).map((t) => t.id);
    const conjunto = new Set(todos);
    activosRef.current = conjunto;
    setActivos(conjunto);
    setCargandoKind("todas");
    try {
      const pares = await Promise.all(todos.map(async (k) => [k, await asegurarPuntos(k)] as const));
      for (const [k, filas] of pares) crearMarcadores(k, filas);
    } finally {
      setCargandoKind(null);
    }
    sincronizarVisibles();
  }, [asegurarPuntos, crearMarcadores, sincronizarVisibles]);

  const ocultarTodo = useCallback(() => {
    activosRef.current = new Set();
    setActivos(new Set());
    sincronizarVisibles();
  }, [sincronizarVisibles]);

  const abrirPorId = useCallback(
    async (id: string) => {
      try {
        if (!busquedaRef.current) {
          busquedaRef.current = await cargarBusqueda();
          setFilasBusqueda(busquedaRef.current);
        }
        const fila = busquedaRef.current.find((f) => f[0] === id);
        if (!fila) {
          setAviso(`No encontramos el punto «${id}».`);
          const url = new URL(window.location.href);
          url.searchParams.delete("p");
          window.history.replaceState(null, "", url.toString());
          return;
        }
        setAviso(null);
        const kind = fila[1];
        if (!activosRef.current.has(kind)) {
          const s = new Set(activosRef.current);
          s.add(kind);
          activosRef.current = s;
          setActivos(s);
          await activarKind(kind);
        }
        const filas = await asegurarPuntos(kind);
        const punto = filas.find((p) => p[0] === id);
        if (punto) seleccionar(punto);
      } catch (e) {
        console.warn("abrirPorId falló:", e);
        setAviso("Sin conexión y esta categoría aún no está descargada. Conéctate un momento y vuelve a intentarlo.");
      }
    },
    [activarKind, asegurarPuntos, seleccionar],
  );

  useEffect(() => {
    soloNoEncontradosRef.current = soloNoEncontrados;
    sincronizarVisibles();
  }, [soloNoEncontrados, sincronizarVisibles]);

  // ---------- montaje del mapa ----------
  useEffect(() => {
    let cancelado = false;
    const contenedor = contenedorRef.current;
    if (!contenedor) return;
    const marcadoresLocal = marcadoresRef.current;
    const visiblesLocal = visiblesRef.current;
    const puntosLocal = puntosRef.current;
    const filasLocal = filasRef.current;
    const kindPorIdLocal = kindPorIdRef.current;

    const mapa = L.map(contenedor, {
      crs: L.CRS.Simple,
      minZoom: -1.25,
      maxZoom: 5.5,
      zoomSnap: 0.1,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 90,
      attributionControl: true,
      zoomControl: true,
      preferCanvas: true,
      maxBoundsViscosity: 0.6,
    });
    mapaRef.current = mapa;
    mapa.attributionControl.setPrefix(false);
    mapa.attributionControl.addAttribution(
      'Puntos: <a href="https://gta6.fbritoferreira.com/" rel="noopener noreferrer" target="_blank">Open GTA 6 Map</a> · CC BY 4.0',
    );
    mapa.setMaxBounds([
      [-1184, -160],
      [160, 1184],
    ]);

    for (const [nombre, z] of [
      ["fondo", 150],
      ["etiquetas", 380],
      ["puntos", 450],
      ["cluster", 460],
    ] as const) {
      const pane = mapa.createPane(nombre);
      pane.style.zIndex = String(z);
      if (nombre === "etiquetas") pane.style.pointerEvents = "none";
    }
    mapa.getPane("puntos")!.style.pointerEvents = "auto";
    renderPuntosRef.current = L.canvas({ pane: "puntos", padding: 0.4 });

    const cluster = new MarkerClusterGroup<L.CircleMarker>({
      clusterPane: "cluster",
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      zoomToBoundsOnClick: true,
      chunkedLoading: true,
      chunkInterval: 60,
      chunkDelay: 20,
      chunkProgress: (procesados: number, total: number) => {
        setAvanceDibujo(procesados >= total ? null : { procesados, total });
      },
      maxClusterRadius: (zoom) => (zoom < 0.5 ? 50 : zoom < 1.5 ? 44 : 36),
      iconCreateFunction: (c) => {
        const n = c.getChildCount();
        const tam = Math.round(Math.min(40, Math.max(26, 20 + Math.sqrt(n) * 1.2)));
        return new L.DivIcon({
          html: `<span>${fmt(n)}</span>`,
          className: "cluster-icono",
          iconSize: [tam, tam],
        });
      },
    });
    mapa.addLayer(cluster as unknown as L.Layer);
    clusterRef.current = cluster;

    let vistaActual: [number, number, number, number] = [211, -761, 590, -215];
    const ajustarVista = (vista?: [number, number, number, number]) => {
      mapa.invalidateSize();
      if (vista) vistaActual = vista;
      const [x0, y0, x1, y1] = vistaActual;
      mapa.fitBounds(
        [
          [y0, x0],
          [y1, x1],
        ],
        { padding: [14, 14], animate: false },
      );
    };
    ajustarVistaRef.current = () => ajustarVista();
    requestAnimationFrame(() => {
      ajustarVista();
      window.setTimeout(() => ajustarVista(), 120);
    });
    const observador = new ResizeObserver(() => mapa.invalidateSize());
    observador.observe(contenedor);

    (async () => {
      try {
        const [ind, geo] = await Promise.all([
          cargarIndice(),
          fetch("/geo/etiquetas.json").then((r) => {
            if (!r.ok) throw new Error("etiquetas del mapa");
            return r.json() as Promise<GeoEtiquetas>;
          }),
        ]);
        if (cancelado) return;
        indiceRef.current = ind;
        for (const t of ind.tipos) tiposRef.current.set(t.id, t);
        setIndice(ind);

        if (!panesListos.current) {
          panesListos.current = true;
          dibujarBase(mapa, geo.etiquetas);
          if (Array.isArray(geo.vista) && geo.vista.length === 4) ajustarVista(geo.vista);
        }

        // categorías activas al abrir: ?cat=<id> deja solo esa; si no, las destacadas
        const params = new URLSearchParams(window.location.search);
        const catPedida = params.get("cat");
        const catValida =
          catPedida && ind.tipos.some((t) => t.id === catPedida && t.total > 0) ? catPedida : null;
        const iniciales = catValida
          ? [catValida]
          : ind.tipos.filter((t) => t.destacado && t.total > 0).map((t) => t.id);
        const s = new Set(iniciales);
        activosRef.current = s;
        setActivos(s);
        for (const k of iniciales) void activarKind(k);

        const pid = new URLSearchParams(window.location.search).get("p");
        if (pid) void abrirPorId(pid);
      } catch (e) {
        if (!cancelado) setError(e instanceof Error ? e.message : "No se pudo cargar el mapa.");
      }
    })();

    return () => {
      cancelado = true;
      observador.disconnect();
      // detener cualquier cola de chunkedLoading del cluster antes de destruir el mapa
      try {
        clusterRef.current?.clearLayers();
      } catch {
        /* el cluster ya podía estar destruido */
      }
      // el renderer de canvas puede tener un rAF de redibujo pendiente: destruimos el mapa en el siguiente frame
      const mapaParaBorrar = mapa;
      requestAnimationFrame(() => {
        try {
          mapaParaBorrar.remove();
        } catch {
          /* ya destruido */
        }
      });
      mapaRef.current = null;
      clusterRef.current = null;
      panesListos.current = false;
      renderPuntosRef.current = null;
      highlightRef.current = null;
      marcadoresLocal.clear();
      visiblesLocal.clear();
      puntosLocal.clear();
      filasLocal.clear();
      kindPorIdLocal.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Accesibilidad del modal "Mi progreso": foco inicial, Escape, trampa de Tab y devolución del foco.
  useEffect(() => {
    if (!modalProgreso) return;
    const caja = modalCajaRef.current;
    const anterior = modalBotonRef.current;
    const primerBoton = caja?.querySelector<HTMLElement>("button, input, [tabindex]:not([tabindex='-1'])");
    primerBoton?.focus();
    const alPulsar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalProgreso(false);
        return;
      }
      if (e.key !== "Tab" || !caja) return;
      const focos = Array.from(
        caja.querySelectorAll<HTMLElement>("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"),
      ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
      if (!focos.length) return;
      const primero = focos[0];
      const ultimo = focos[focos.length - 1];
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    };
    document.addEventListener("keydown", alPulsar);
    return () => {
      document.removeEventListener("keydown", alPulsar);
      anterior?.focus();
    };
  }, [modalProgreso]);

  // -------------------- render --------------------
  const grupos = useMemo(() => {
    if (!indice) return [];
    return indice.grupos
      .map((g) => ({ ...g, tipos: indice.tipos.filter((t) => t.grupo === g.id && t.total > 0) }))
      .filter((g) => g.tipos.length > 0);
  }, [indice]);

  const exportarArchivo = () => {
    const blob = new Blob([exportar()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gtall6-progreso.json";
    a.click();
    URL.revokeObjectURL(url);
    setMensaje("Progreso exportado como gtall6-progreso.json");
  };

  const alImportar = async (archivo: File) => {
    const texto = await archivo.text();
    const r = importar(texto);
    if (r.ok) {
      setMensaje(`Importados ${r.importados} puntos con progreso.`);
      for (const id of marcadoresRef.current.keys()) refrescarMarcador(id);
      sincronizarVisibles();
    } else {
      setMensaje(`Error: ${r.error}`);
    }
  };

  const alReiniciar = () => {
    if (!window.confirm("¿Borrar todo tu progreso (encontrados, favoritos y notas) de este dispositivo?")) return;
    resetear();
    for (const id of marcadoresRef.current.keys()) refrescarMarcador(id);
    sincronizarVisibles();
    setMensaje("Progreso borrado.");
  };

  const seleccionarResultado = (fila: FilaBusqueda) => {
    setConsulta("");
    setIndiceResultado(0);
    void abrirPorId(fila[0]);
  };

  const punto = seleccion?.punto ?? null;
  const tipoSel = seleccion?.tipo ?? null;
  const entrada = seleccionId ? progreso[seleccionId] : undefined;

  const toastTimer = useRef<number | null>(null);
  const mostrarToast = (texto: string) => {
    setToast(texto);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const compartir = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    const titulo = seleccion ? `${seleccion.punto[3]} · GTAll6` : "GTAll6";
    try {
      if (navigator.share) {
        await navigator.share({ title: titulo, url });
        return;
      }
    } catch {
      // el usuario canceló el diálogo nativo: no hay nada que avisar
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      mostrarToast("Enlace copiado al portapapeles.");
    } catch {
      mostrarToast("No se pudo copiar. Copia la dirección desde la barra del navegador.");
    }
  };

  return (
    <div className="mapa-pagina">
      <div className="mapa-layout">
        <aside className={`panel ${panelAbierto ? "abierto" : ""}`} aria-label="Panel del mapa">
          <button
            type="button"
            className="panel-asa"
            onClick={() => setPanelAbierto((v) => !v)}
            aria-expanded={panelAbierto}
          >
            {panelAbierto ? "Contraer" : `Puntos (${fmt(total)}) · ${encontrados === 1 ? "1 encontrado" : `${fmt(encontrados)} encontrados`}`}
          </button>
          <div className="panel-tope">
            <div className="panel-titulo">
              <h1>Mapa de Leonida</h1>
            </div>
            <p className="panel-credito">
              {fmt(total)} puntos ·{" "}
              <a href="https://gta6.fbritoferreira.com/" target="_blank" rel="noopener noreferrer">
                Open GTA 6 Map
              </a>{" "}
              (CC BY 4.0)
            </p>
            <div className="buscador" role="search">
              <label htmlFor="buscador-mapa" className="solo-lectores">
                Buscar puntos por nombre o zona
              </label>
              <input
                id="buscador-mapa"
                type="search"
                placeholder="Buscar: cajero, Vice City, callejón…"
                value={consulta}
                autoComplete="off"
                role="combobox"
                aria-expanded={consulta.trim().length > 1 && resultados.length > 0}
                aria-controls="lista-resultados"
                aria-autocomplete="list"
                aria-activedescendant={
                  consulta.trim().length > 1 && resultados.length > 0
                    ? `opcion-${resultados[Math.min(indiceResultado, resultados.length - 1)][0]}`
                    : undefined
                }
                onChange={(e) => {
                  setConsulta(e.target.value);
                  setIndiceResultado(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setConsulta("");
                    return;
                  }
                  if (!resultados.length) return;
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setIndiceResultado((i) => (i + 1) % resultados.length);
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setIndiceResultado((i) => (i - 1 + resultados.length) % resultados.length);
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    const fila = resultados[Math.min(indiceResultado, resultados.length - 1)];
                    if (fila) seleccionarResultado(fila);
                  }
                }}
                onFocus={() => {
                  if (!busquedaRef.current) {
                    void cargarBusqueda().then((rows) => {
                      busquedaRef.current = rows;
                      setFilasBusqueda(rows);
                    });
                  }
                }}
              />
              {consulta.trim().length > 1 && resultados.length > 0 && (
                <ul className="buscador-resultados" id="lista-resultados" role="listbox">
                  {resultados.map((f, i) => (
                    <li key={f[0]} role="presentation">
                      <button
                        type="button"
                        role="option"
                        id={`opcion-${f[0]}`}
                        aria-selected={i === indiceResultado}
                        className={i === indiceResultado ? "activo" : undefined}
                        onMouseEnter={() => setIndiceResultado(i)}
                        onClick={() => seleccionarResultado(f)}
                      >
                        {f[4]}
                        <small>
                          {nombresKind[f[1]] ?? f[1]}
                          {f[5] ? ` · ${f[5]}` : ""}
                        </small>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="panel-cuerpo">
            {error && <p style={{ color: "var(--ambar)" }}>{error}</p>}
            {aviso && (
              <p className="aviso-ayuda" role="status" style={{ color: "var(--ambar)" }}>
                {aviso}
              </p>
            )}

            {punto && tipoSel ? (
              <div className="ficha">
                <button type="button" className="enlace-volver" onClick={cerrarSeleccion}>
                  ← Volver a la lista
                </button>
                <div className="ficha-top">
                  <span className="ficha-tipo" style={{ borderColor: tipoSel.color, color: "#fff" }}>
                    <IconoTipo id={tipoSel.id} color={tipoSel.color} tam={14} /> {tipoSel.nombre}
                  </span>
                  {punto[8] && <span className="chip">Edición {punto[8]}</span>}
                </div>
                <h2>{punto[3]}</h2>
                <p className="ficha-zona">
                  {punto[4]}
                  {punto[6] ? ` · ${punto[6]}` : ""}
                </p>
                {punto[5] && <p className="ficha-desc">{punto[5]}</p>}
                <div className="ficha-acciones">
                  <button
                    type="button"
                    className={`btn btn-pequeno ${entrada?.e ? "activo" : "btn-sec"}`}
                    aria-pressed={Boolean(entrada?.e)}
                    onClick={() => {
                      marcarEncontrado(punto[0]);
                      refrescarMarcador(punto[0]);
                      if (soloNoEncontrados) sincronizarVisibles();
                    }}
                  >
                    {entrada?.e ? "✓ Encontrado" : "Marcar encontrado"}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-pequeno ${entrada?.f ? "activo" : "btn-sec"}`}
                    aria-pressed={Boolean(entrada?.f)}
                    onClick={() => {
                      toggleFavorito(punto[0]);
                      refrescarMarcador(punto[0]);
                    }}
                  >
                    {entrada?.f ? "★ Favorito" : "☆ Favorito"}
                  </button>
                </div>
                <button type="button" className="btn btn-pequeno btn-sec" onClick={compartir}>
                  Compartir enlace
                </button>
                <label className="solo-lectores" htmlFor="nota-punto">
                  Nota personal sobre este punto
                </label>
                <textarea
                  id="nota-punto"
                  placeholder="Tu nota (se guarda en este dispositivo)…"
                  value={entrada?.n ?? ""}
                  onChange={(e) => setNota(punto[0], e.target.value)}
                />
                {punto[10]?.length > 0 && (
                  <p className="ficha-fuente">
                    Fuente{punto[10].length > 1 ? "s" : ""} del punto:{" "}
                    {punto[10].map((u, i) => (
                      <span key={u}>
                        {i > 0 ? " · " : ""}
                        <a href={u} target="_blank" rel="noopener noreferrer">
                          enlace {i + 1}
                        </a>
                      </span>
                    ))}
                  </p>
                )}
                <p className="ficha-fuente">
                  Punto {punto[0]} · {punto[7] ? "colaboración comunitaria" : "dato comunitario"} de{" "}
                  <a href="https://gta6.fbritoferreira.com/" target="_blank" rel="noopener noreferrer">
                    Open GTA 6 Map
                  </a>{" "}
                  (CC BY 4.0).
                </p>
              </div>
            ) : (
              <>
                <div className="progreso-caja">
                  <div className="progreso-texto">
                    <span>
                      <b>{fmt(encontrados)}</b> de {fmt(total)} encontrados
                    </span>
                    <span>{porcentaje}%</span>
                  </div>
                  <div
                    className="progreso-barra"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={porcentaje}
                    aria-label="Porcentaje de puntos encontrados"
                  >
                    <span style={{ width: `${porcentaje}%` }} />
                  </div>
                </div>

                <div className="panel-acciones">
                  <button type="button" className="btn btn-pequeno btn-sec" onClick={mostrarTodo}>
                    Activar todas
                  </button>
                  <button type="button" className="btn btn-pequeno btn-sec" onClick={ocultarTodo}>
                    Desactivar todas
                  </button>
                  <label className="chip" style={{ cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={soloNoEncontrados}
                      onChange={(e) => setSoloNoEncontrados(e.target.checked)}
                    />{" "}
                    Solo no encontrados
                  </label>
                </div>

                <div className="panel-acciones">
                  <button
                    ref={modalBotonRef}
                    type="button"
                    className="btn btn-pequeno btn-sec"
                    onClick={() => setModalProgreso(true)}
                  >
                    Mi progreso ({favoritos} ★)
                  </button>
                  <span className="chip">
                    Mostrando <b>{fmt(dibujados)}</b> puntos
                  </span>
                  {cargandoKind && (
                    <span className="chip">
                      {cargandoKind === "todas" ? "Cargando todas…" : `Cargando ${nombresKind[cargandoKind] ?? cargandoKind}…`}
                    </span>
                  )}
                  {avanceDibujo && (
                    <span className="chip" role="status">
                      Dibujando {fmt(avanceDibujo.procesados)}/{fmt(avanceDibujo.total)}…
                    </span>
                  )}
                </div>

                {grupos.map((g) => (
                  <section key={g.id} aria-label={g.nombre}>
                    <h2 className="grupo-titulo">{g.nombre}</h2>
                    <ul className="kind-lista">
                      {g.tipos.map((t) => {
                        const on = activos.has(t.id);
                        return (
                          <li key={t.id} className={`kind-fila ${on ? "" : "apagado"}`}>
                            <button
                              type="button"
                              className="interruptor"
                              role="switch"
                              aria-checked={on}
                              aria-label={`Mostrar ${t.nombre}`}
                              onClick={() => alternarKind(t.id)}
                            />
                            <button
                              type="button"
                              className="kind-boton"
                              onClick={() => {
                                if (!on) alternarKind(t.id);
                                else soloEste(t.id);
                              }}
                              title={on ? "Dejar solo esta categoría" : "Mostrar esta categoría"}
                            >
                              <span className="kind-punto" style={{ color: t.color }} aria-hidden="true">
                                <IconoTipo id={t.id} tam={18} />
                              </span>
                              <span className="kind-nombre">{t.nombre}</span>
                              <span className="kind-cuenta">{fmt(t.total)}</span>
                            </button>
                            {on && (
                              <button type="button" className="kind-solo" onClick={() => soloEste(t.id)}>
                                Solo
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
                {!indice && !error && <p className="panel-vacio">Cargando categorías…</p>}
              </>
            )}
          </div>
        </aside>

        <div className="mapa-lienzo">
          <div ref={contenedorRef} style={{ position: "absolute", inset: 0 }} aria-label="Mapa interactivo de Leonida" />
          <button
            type="button"
            className="mapa-reencuadrar"
            onClick={() => ajustarVistaRef.current?.()}
            title="Ver toda Leonida"
            aria-label="Ver toda Leonida"
          >
            ⤢
          </button>
        </div>
      </div>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {modalProgreso && (
        <div className="modal-fondo" role="dialog" aria-modal="true" aria-labelledby="titulo-modal-progreso">
          <div className="tarjeta modal" ref={modalCajaRef}>
            <h2 id="titulo-modal-progreso">Mi progreso</h2>
            <p className="aviso-ayuda">
              Tu progreso se guarda solo en este dispositivo (sin cuentas ni servidores). Exporta un archivo para
              llevarlo a otro navegador o teléfono.
            </p>
            <p className="aviso-ayuda">
              <b>{encontrados}</b> encontrados · <b>{favoritos}</b> favoritos
            </p>
            <div className="modal-acciones">
              <button type="button" className="btn btn-pequeno" onClick={exportarArchivo}>
                Exportar archivo
              </button>
              <button type="button" className="btn btn-pequeno btn-sec" onClick={() => archivoRef.current?.click()}>
                Importar archivo
              </button>
              <button type="button" className="btn btn-pequeno btn-sec" onClick={alReiniciar}>
                Borrar todo
              </button>
            </div>
            <input
              ref={archivoRef}
              type="file"
              accept="application/json,.json"
              className="solo-lectores"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void alImportar(f);
                e.target.value = "";
              }}
            />
            {mensaje && (
              <p className="aviso-ayuda" role="status">
                {mensaje}
              </p>
            )}
            <div className="modal-acciones">
              <button type="button" className="btn btn-pequeno btn-sec" onClick={() => setModalProgreso(false)}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function contarEncontradosMemo(puntos: Record<string, { e?: boolean; f?: boolean; n?: string }>): number {
  let n = 0;
  for (const k in puntos) if (puntos[k].e) n += 1;
  return n;
}

/** Dibuja el mapa base: teselas reales de gtadb (z0–z5, CC BY 4.0) sobre un fondo propio de respaldo + rótulos. */
function dibujarBase(mapa: L.Map, etiquetas: EtiquetaGeo[]) {
  // Respaldo offline/propio debajo de las teselas (si una tesela no carga, se ve este fondo).
  L.imageOverlay("/geo/fondo.webp", [
    [-1024, 0],
    [0, 1024],
  ], { pane: "fondo", interactive: false, alt: "Mapa de Leónida" }).addTo(mapa);

  // Teselas gtadb.org: maps/tiles/6/day/{z}/{z},{y},{x}.jpg; a zoom Z el mundo mide 1024·2^Z px (4 teselas por eje en Z=0).
  L.tileLayer("/tiles/leonida/{z}/{z},{y},{x}.jpg", {
    tileSize: 256,
    minZoom: -1.25,
    maxZoom: 5.5,
    minNativeZoom: 0,
    maxNativeZoom: 5,
    bounds: [
      [-1024, 0],
      [0, 768], // gtadb no tiene la columna x=3 en z0: limitamos para no pedir teselas que no existen
    ],
    noWrap: true,
    keepBuffer: 2,
    attribution:
      'Teselas: <a href="https://map.gtadb.org" rel="noopener noreferrer" target="_blank">gtadb.org</a> y colaboradores · CC BY 4.0',
  }).addTo(mapa);

  for (const e of etiquetas) {
    L.marker([e.y, e.x], {
      pane: "etiquetas",
      interactive: false,
      keyboard: false,
      icon: L.divIcon({
        className: `mapa-etiqueta${e.principal ? " principal" : ""}`,
        html: escapeHtml(e.nombre.toUpperCase()),
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      }),
    }).addTo(mapa);
  }
}

function IconoTipo({ id, color, tam }: { id: string; color?: string; tam?: number }) {
  const url = `url(/iconos/tipos/${id}.svg)`;
  return (
    <span
      className="icono-tipo"
      aria-hidden="true"
      style={{
        width: tam ?? 16,
        height: tam ?? 16,
        ...(color ? { color } : {}),
        WebkitMaskImage: url,
        maskImage: url,
      }}
    />
  );
}

function escapeHtml(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}
