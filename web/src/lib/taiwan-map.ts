import "server-only";

// 把內政部縣市界線資料（TopoJSON）轉成 SVG 路徑。
// 在伺服器上算一次就好，瀏覽器只收到畫好的圖形，不用下載地圖資料或繪圖程式。

import { geoArea, geoCentroid, geoDistance, geoMercator, geoPath, type GeoProjection } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon } from "geojson";
import atlas from "taiwan-atlas/counties-10t.json";

type Props = { COUNTYID: string; COUNTYNAME: string; COUNTYENG: string };

export type MapShape = { id: string; d: string };
export type MapInset = { id: string; x: number; y: number; w: number; h: number; shape: MapShape };

export const MAP_W = 600;
export const MAP_H = 820;

const topo = atlas as unknown as Topology<{ counties: GeometryCollection<Props> }>;
const all = feature(topo, topo.objects.counties) as FeatureCollection<Geometry, Props>;

// 金門（W）、馬祖（Z）離本島很遠，照比例畫會讓本島變很小，所以放在左上角的小框裡
const INSET_IDS = ["Z", "W"];
const mainFeatures = all.features.filter((f) => !INSET_IDS.includes(f.properties.COUNTYID));

function pathFor(f: Feature<Geometry, Props>, projection: GeoProjection): MapShape {
  return { id: f.properties.COUNTYID, d: geoPath(projection)(f) ?? "" };
}

// 麥卡托投影（Mercator）：把地球表面的經緯度攤平成平面座標；fitExtent 自動縮放到指定的範圍
const mainProjection = geoMercator().fitExtent(
  [[150, 20], [MAP_W - 20, MAP_H - 20]],
  { type: "FeatureCollection", features: mainFeatures },
);

export const MAIN_SHAPES: MapShape[] = mainFeatures.map((f) => pathFor(f, mainProjection));

/**
 * 小框的縮放範圍只看「主要島群」：例如金門縣還包含很遠的烏坵，
 * 如果把它也算進去，主島會被縮到幾乎看不見。
 * 做法：找出面積最大的島，只保留離它 0.5 度（約 50 公里）以內的島來決定縮放。
 */
function mainCluster(f: Feature<Geometry, Props>): Feature<Geometry, Props> {
  if (f.geometry.type !== "MultiPolygon") return f;
  const polys = (f.geometry as MultiPolygon).coordinates.map((c): Polygon => ({ type: "Polygon", coordinates: c }));
  const biggest = polys.reduce((a, b) => (geoArea(b) > geoArea(a) ? b : a));
  const center = geoCentroid(biggest);
  const near = polys.filter((pg) => geoDistance(geoCentroid(pg), center) < (0.5 * Math.PI) / 180);
  return { ...f, geometry: { type: "MultiPolygon", coordinates: near.map((pg) => pg.coordinates) } };
}

export const INSETS: MapInset[] = INSET_IDS.map((id, i) => {
  const f = all.features.find((x) => x.properties.COUNTYID === id)!;
  const box = { x: 16, y: 20 + i * 150, w: 130, h: 130 };
  const projection = geoMercator()
    .fitExtent([[box.x + 12, box.y + 12], [box.x + box.w - 12, box.y + box.h - 28]], mainCluster(f))
    // 裁切：超出小框的部分（例如烏坵）不畫，避免被畫到地圖上錯誤的位置
    .clipExtent([[box.x, box.y], [box.x + box.w, box.y + box.h]]);
  return { id, ...box, shape: pathFor(f, projection) };
});
