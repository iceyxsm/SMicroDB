export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Bounds {
  position: Position;
  size: Size;
}

export interface Viewport {
  offset: Position;
  zoom: number;
}

export interface TableNode {
  tableId: string;
  position: Position;
  collapsed: boolean;
  width: number;
}

export interface SubjectArea {
  id: string;
  name: string;
  position: Position;
  size: Size;
  color: string;
}

export interface Note {
  id: string;
  content: string;
  position: Position;
  color: string;
}

export interface Diagram {
  id: string;
  name: string;
  viewport: Viewport;
  tableNodes: TableNode[];
  subjectAreas: SubjectArea[];
  notes: Note[];
}
