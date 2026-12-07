const SITE = (process.env.SITE || 'https://mini-4wd-parts-shop.vercel.app').replace(/\/$/, '')
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD first.')
  process.exit(1)
}

const p = (sku, name, brand, model, category, price, stock, description, specifications) => ({
  sku, name, brand, model, category, price, stock, sold: 0, description, specifications,
})

const products = [
  p('DEMO-WHL-001', 'Large Diameter Wheels (Black)', 'Tamiya', 'Large Dia. Wheel', 'Wheels', 180, 40, 'Large-diameter wheels for higher top speed on straight tracks. Demo item.', 'Diameter: 26 mm; Material: plastic; Set of 4'),
  p('DEMO-WHL-002', 'Low-Profile Wheels (Red)', 'Tamiya', 'Low-Profile Wheel', 'Wheels', 150, 35, 'Lightweight low-profile wheels for better cornering. Demo item.', 'Diameter: 22 mm; Material: plastic; Set of 4'),
  p('DEMO-TIR-001', 'Low-Profile Tires (Hard)', 'Tamiya', 'Hard Tire', 'Tires', 120, 60, 'Hard rubber tires with low rolling resistance. Demo item.', 'Diameter: 22 mm; Hardness: hard; Set of 4'),
  p('DEMO-TIR-002', 'Large Diameter Tires (Soft)', 'Tamiya', 'Soft Tire', 'Tires', 130, 50, 'Soft grippy tires for tight corners. Demo item.', 'Diameter: 26 mm; Hardness: soft; Set of 4'),
  p('DEMO-MOT-001', 'Torque-Tuned Motor', 'Tamiya', 'Torque-Tuned 2', 'Motors', 350, 25, 'Motor tuned for strong acceleration out of corners. Demo item.', 'Voltage: 1.5 V; Type: brushed; Weight: 28 g'),
  p('DEMO-MOT-002', 'Hyper-Dash Motor', 'Tamiya', 'Hyper-Dash 3', 'Motors', 420, 20, 'High-speed motor for competition runs. Demo item.', 'Voltage: 1.5 V; Type: brushed; Weight: 28 g'),
  p('DEMO-GER-001', 'Super Hard Gear Set (3.7:1)', 'Tamiya', 'Gear Set 3.7', 'Gears', 160, 45, 'Durable gear set for high top speed. Demo item.', 'Ratio: 3.7:1; Material: hard plastic'),
  p('DEMO-GER-002', 'Super Hard Gear Set (4.0:1)', 'Tamiya', 'Gear Set 4.0', 'Gears', 160, 45, 'Balanced gear set for speed and acceleration. Demo item.', 'Ratio: 4.0:1; Material: hard plastic'),
  p('DEMO-CHS-001', 'FM-A Chassis Set', 'Tamiya', 'FM-A', 'Chassis', 650, 15, 'Front-motor chassis, a good base for first builds. Demo item.', 'Layout: front motor; Material: reinforced plastic'),
  p('DEMO-CHS-002', 'MA Chassis Set', 'Tamiya', 'MA', 'Chassis', 700, 12, 'Mid-motor chassis with good balance. Demo item.', 'Layout: mid motor; Material: reinforced plastic'),
  p('DEMO-BDY-001', 'Racing Body Shell (Clear)', 'Tamiya', 'Clear Body', 'Body Shells', 300, 30, 'Clear polycarbonate-style shell, ready to paint. Demo item.', 'Material: plastic; Includes: shell and mounts'),
  p('DEMO-ROL-001', 'Plastic Rollers 13mm (Set)', 'Tamiya', 'Roller 13mm', 'Rollers', 90, 80, 'Low-friction rollers that guide the car along track walls. Demo item.', 'Diameter: 13 mm; Quantity: 4'),
  p('DEMO-BRG-001', 'Ball Bearings 620 (Set)', 'Tamiya', 'Bearing 620', 'Bearings', 250, 70, 'Smooth ball bearings that reduce friction on the axles. Demo item.', 'Size: 620; Quantity: 4'),
  p('DEMO-SHF-001', 'Stainless Steel Shafts (Set)', 'Tamiya', 'Steel Shaft', 'Shafts', 110, 55, 'Straight stainless shafts for smooth wheel spin. Demo item.', 'Material: stainless steel; Quantity: 2'),
  p('DEMO-SPR-001', 'Hard Springs (Set)', 'Tamiya', 'Spring Set', 'Springs', 85, 40, 'Springs for suspension setups. Demo item.', 'Type: hard; Quantity: 4'),
  p('DEMO-SCR-001', 'Screw and Nut Assortment', 'Tamiya', 'Screw Set', 'Screws and Nuts', 70, 100, 'Assorted screws and nuts for assembly and repairs. Demo item.', 'Sizes: M2 and M3; Quantity: 40 pieces'),
  p('DEMO-STK-001', 'Racing Decal Sheet', 'Tamiya', 'Decal Sheet A', 'Stickers and Decals', 60, 90, 'Colorful decals to personalize your body shell. Demo item.', 'Size: A5 sheet; Waterproof: yes'),
  p('DEMO-BAT-001', 'AA Alkaline Batteries (2 pcs)', 'Tamiya', 'AA Pair', 'Batteries', 95, 120, 'Two AA batteries to power your car. Demo item.', 'Type: AA alkaline; Quantity: 2'),
  p('DEMO-ACC-001', 'Pit Tool Set', 'Tamiya', 'Tool Set', 'Accessories', 450, 18, 'Basic tools for assembly and tuning. Demo item.', 'Includes: screwdriver, pliers, cutter'),
  p('DEMO-CAR-001', 'Complete Mini 4WD Racer (Assembled Kit)', 'Tamiya', 'Starter Racer', 'Complete Mini 4WD Cars', 1200, 10, 'Ready-to-build starter car with body, chassis and motor. Demo item.', 'Chassis: FM-A; Motor: included; Skill: beginner'),
]

async function main() {
  const login = await fetch(`${SITE}/api/admins/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  })
  const data = await login.json().catch(() => ({}))
  if (!login.ok || !data.token) {
    console.error('Login failed:', login.status, JSON.stringify(data).slice(0, 300))
    process.exit(1)
  }
  console.log('Logged in. Adding products...')
  let ok = 0, skipped = 0, failed = 0
  for (const prod of products) {
    const res = await fetch(`${SITE}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `JWT ${data.token}` },
      body: JSON.stringify(prod),
    })
    if (res.ok) { ok++; console.log('Added  ', prod.sku) }
    else {
      const body = await res.text()
      if (/unique|already|duplicate/i.test(body)) { skipped++; console.log('Exists ', prod.sku) }
      else { failed++; console.log('FAILED ', prod.sku, res.status, body.slice(0, 200)) }
    }
  }
  console.log(`Done. Added ${ok}, already existed ${skipped}, failed ${failed}.`)
}
main().catch((e) => { console.error(e); process.exit(1) })
