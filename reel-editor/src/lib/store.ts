import { useCallback, useEffect, useRef, useState } from "react";
import { emptyProject, type Project, type Style } from "../types";

const STYLE_KEY = "reel-editor:style";

const loadSavedStyle = (): Partial<Style> => {
  try {
    return JSON.parse(localStorage.getItem(STYLE_KEY) ?? "{}") as Partial<Style>;
  } catch {
    return {};
  }
};

// Project state with undo/redo. Your style (colours, name, captions look) is
// remembered in this browser so every new reel starts with your brand.
export const useProject = () => {
  const [project, setProject] = useState<Project>(() => ({
    ...emptyProject,
    style: { ...emptyProject.style, ...loadSavedStyle() },
  }));
  const past = useRef<Project[]>([]);
  const future = useRef<Project[]>([]);
  const [, force] = useState(0);

  useEffect(() => {
    localStorage.setItem(STYLE_KEY, JSON.stringify(project.style));
  }, [project.style]);

  // Save an undo point. Call once before a drag, then update with record=false.
  const checkpoint = useCallback(() => {
    setProject((p) => {
      past.current.push(p);
      if (past.current.length > 100) past.current.shift();
      future.current = [];
      return p;
    });
  }, []);

  const update = useCallback((fn: (p: Project) => Project, record = true) => {
    setProject((p) => {
      const next = fn(p);
      if (record && next !== p) {
        past.current.push(p);
        if (past.current.length > 100) past.current.shift();
        future.current = [];
      }
      return next;
    });
  }, []);

  const undo = useCallback(() => {
    setProject((p) => {
      const prev = past.current.pop();
      if (!prev) return p;
      future.current.push(p);
      return prev;
    });
    force((n) => n + 1);
  }, []);

  const redo = useCallback(() => {
    setProject((p) => {
      const next = future.current.pop();
      if (!next) return p;
      past.current.push(p);
      return next;
    });
    force((n) => n + 1);
  }, []);

  return { project, update, checkpoint, undo, redo };
};

export type Selection = { kind: "main" | "broll" | "text"; id: string } | null;
