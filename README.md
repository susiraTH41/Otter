# Otter

นากทะเล 3D ที่เดินเล่นเป็นเกม นั่งบนเดสก์ท็อป และอยู่บนหน้าจอโฮมได้

| โฟลเดอร์ | คืออะไร |
|---|---|
| `game/` | เกม "นากเก็บหอย" เก็บหอย 12 ตัว หลบปู แล้วกลับไปจุดดาวบนต้นคริสต์มาส |
| `otter/` | โมเดลนากนอนหงาย (`otter.glb`) พร้อมกระดูกและท่าเคลื่อนไหว และสคริปต์ที่ปั้นมัน |
| `otter-desktop/` | นากบนเดสก์ท็อป Windows เปิด `Otter.exe` ได้เลย ไม่ต้องติดตั้ง |
| `otter-widget/` | โค้ด widget สำหรับแอป Claude บน iPhone/iPad |

## เล่นเกม

ต้องมี [Node.js](https://nodejs.org) 20.11 ขึ้นไป และต่ออินเทอร์เน็ต (โหลด three.js กับฟอนต์จาก CDN)

```
node game/serve.mjs
```

แล้วเปิด http://localhost:8744

| ปุ่ม | ทำอะไร |
|---|---|
| WASD / ลูกศร | เดิน ว่ายน้ำ |
| Shift | วิ่ง |
| Space | กระโดด (ในน้ำคือกลิ้งตัว) |
| E | เล่นท่า |
| ลากเมาส์ / ล้อเมาส์ | หมุนกล้อง / ซูม |

บนจอสัมผัสมีจอยสติ๊กและปุ่มให้

## นากบนเดสก์ท็อป

คลิกคือโยนหิน ดับเบิลคลิกคือสุ่มท่า ลากเพื่อย้าย คลิกขวาเพื่อเปิดเมนู

## สร้างไฟล์ใหม่

```
cd otter && node build.mjs
cd game && node build-walk.mjs
powershell -NoProfile -ExecutionPolicy Bypass -File otter-desktop/src/build.ps1
```

`build.mjs` สร้าง `otter.glb` กับ `model.js` ถ้าแก้โมเดล ให้คัดลอก `otter/model.js` ไปทับ `game/model.js` ด้วย
