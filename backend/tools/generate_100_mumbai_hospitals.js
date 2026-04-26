const fs = require("fs");

async function main() {
  const bbox = "18.88,72.77,19.35,73.02"; // Mumbai bbox

  const query = `
[out:json][timeout:60];
(
  node["amenity"="hospital"](${bbox});
  way["amenity"="hospital"](${bbox});
  relation["amenity"="hospital"](${bbox});
);
out center 250;
`;

  const resp = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "data=" + encodeURIComponent(query),
  });

  if (!resp.ok) {
    console.error("Overpass failed:", resp.status);
    process.exit(1);
  }

  const data = await resp.json();
  const els = data.elements || [];

  const hospitals = [];
  for (const el of els) {
    const tags = el.tags || {};
    const name = tags.name;
    if (!name) continue;

    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (lat == null || lon == null) continue;

    const phone = tags.phone || tags["contact:phone"] || "";
    const address =
      tags["addr:full"] ||
      [tags["addr:housenumber"], tags["addr:street"], tags["addr:suburb"], tags["addr:city"]]
        .filter(Boolean)
        .join(", ");

    hospitals.push({
      name,
      city: "Mumbai",
      latitude: Number(Number(lat).toFixed(6)),
      longitude: Number(Number(lon).toFixed(6)),
      phone: phone || null,
      address: address || null,
    });

    if (hospitals.length >= 100) break;
  }

  const esc = (v) =>
    v == null ? "NULL" : `'${String(v).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;

  let sql = `USE ambulance_booking_db;\n\n`;
  sql += `-- Insert 100 Mumbai hospitals (OSM)\n`;
  sql += `INSERT INTO hospitals (name, city, latitude, longitude, phone, address) VALUES\n`;
  sql += hospitals
    .map(
      (h) =>
        `(${esc(h.name)}, ${esc(h.city)}, ${h.latitude}, ${h.longitude}, ${esc(h.phone)}, ${esc(h.address)})`
    )
    .join(",\n");
  sql += ";\n\n";

  sql += `-- Timings: emergency demo = 24x7\n`;
  sql += `INSERT INTO hospital_timings (hospital_id, open_time, close_time, is_24x7)\n`;
  sql += `SELECT hospital_id, '00:00:00', '23:59:59', 1 FROM hospitals WHERE city='Mumbai';\n\n`;

  sql += `-- Departments: add common emergency-related departments\n`;
  sql += `INSERT INTO hospital_departments (hospital_id, department)\nSELECT hospital_id, 'Emergency' FROM hospitals WHERE city='Mumbai';\n`;
  sql += `INSERT INTO hospital_departments (hospital_id, department)\nSELECT hospital_id, 'Cardiology' FROM hospitals WHERE city='Mumbai';\n`;
  sql += `INSERT INTO hospital_departments (hospital_id, department)\nSELECT hospital_id, 'Trauma' FROM hospitals WHERE city='Mumbai';\n`;
  sql += `INSERT INTO hospital_departments (hospital_id, department)\nSELECT hospital_id, 'Toxicology' FROM hospitals WHERE city='Mumbai';\n`;
  sql += `INSERT INTO hospital_departments (hospital_id, department)\nSELECT hospital_id, 'ICU' FROM hospitals WHERE city='Mumbai';\n`;

  fs.writeFileSync("mumbai_100_hospitals.sql", sql, "utf8");
  console.log("✅ Generated mumbai_100_hospitals.sql with", hospitals.length, "hospitals");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});