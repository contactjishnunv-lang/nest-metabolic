"use client";

import { useState } from "react";

const pathwayLayers = [
  {
    id: "glp1",
    title: "GLP-1 signalling",
    explanation: "Helps coordinate appetite, digestion and glucose-related pathways.",
  },
  {
    id: "satiety",
    title: "Satiety & appetite",
    explanation: "Signals can influence hunger and fullness.",
  },
  {
    id: "glucose",
    title: "Glucose regulation & metabolic response",
    explanation: "GLP-1 pathways interact with glucose control and wider metabolic processes.",
  },
  {
    id: "monitoring",
    title: "Clinical monitoring",
    explanation: "Response and tolerability are reviewed over time.",
  },
] as const;

type LayerId = (typeof pathwayLayers)[number]["id"];

export function Glp1PathwayVisual() {
  const [activeLayer, setActiveLayer] = useState<LayerId>("glp1");
  const activeContent = pathwayLayers.find((layer) => layer.id === activeLayer) ?? pathwayLayers[0];

  const selectLayer = (id: LayerId) => setActiveLayer(id);

  return (
    <div className="glp1-pathway-visual" aria-label="Explore the GLP-1 pathway">
      <div className="glp1-pathway-map">
        <div className="glp1-pathway-ring glp1-pathway-ring-outer" data-active={activeLayer === "glucose"} data-muted={activeLayer !== "glucose"} />
        <div className="glp1-pathway-ring glp1-pathway-ring-middle" data-active={activeLayer === "satiety"} data-muted={activeLayer !== "satiety"} />

        <button
          className="glp1-pathway-control glp1-pathway-outer-control"
          type="button"
          aria-pressed={activeLayer === "glucose"}
          data-active={activeLayer === "glucose"}
          data-muted={activeLayer !== "glucose"}
          onClick={() => selectLayer("glucose")}
          onFocus={() => selectLayer("glucose")}
          onMouseEnter={() => selectLayer("glucose")}
        >
          <span>Glucose regulation <small>& metabolic response</small></span>
        </button>

        <button
          className="glp1-pathway-control glp1-pathway-middle-control"
          type="button"
          aria-pressed={activeLayer === "satiety"}
          data-active={activeLayer === "satiety"}
          data-muted={activeLayer !== "satiety"}
          onClick={() => selectLayer("satiety")}
          onFocus={() => selectLayer("satiety")}
          onMouseEnter={() => selectLayer("satiety")}
        >
          <span>Satiety & appetite</span>
        </button>

        <button
          className="glp1-pathway-layer glp1-pathway-core"
          type="button"
          aria-label="GLP-1 signalling"
          aria-pressed={activeLayer === "glp1"}
          data-active={activeLayer === "glp1"}
          data-muted={activeLayer !== "glp1"}
          onClick={() => selectLayer("glp1")}
          onFocus={() => selectLayer("glp1")}
          onMouseEnter={() => selectLayer("glp1")}
        >
          <strong>GLP-1</strong>
          <span>signalling</span>
        </button>

        <button
          className="glp1-monitoring-control"
          type="button"
          aria-pressed={activeLayer === "monitoring"}
          data-active={activeLayer === "monitoring"}
          onClick={() => selectLayer("monitoring")}
          onFocus={() => selectLayer("monitoring")}
          onMouseEnter={() => selectLayer("monitoring")}
        >
          Clinical monitoring
        </button>
      </div>

      <div className="glp1-pathway-explanation" aria-live="polite" aria-atomic="true">
        <strong>{activeContent.title}</strong>
        <p>{activeContent.explanation}</p>
      </div>
    </div>
  );
}
