import React, { useEffect, useState } from "react";
import "./App.css";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue } from "firebase/database";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCDdETE7LlUnrdCvO8efmU6f9tMh78p6tQ",
  authDomain: "dht11-647d0.firebaseapp.com",
  databaseURL:
    "https://dht11-647d0-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "dht11-647d0",
  storageBucket: "dht11-647d0.firebasestorage.app",
  messagingSenderId: "963941270730",
  appId: "1:963941270730:web:c723d73b709ea391092033",
  measurementId: "G-GV2G6Q6XY4",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Helper to maintain last 20 points
const updateData = (setter, value) => {
  setter((prev) => {
    const newData = [...prev, { time: Date.now(), value }];
    return newData.slice(-20);
  });
};

const SensorCard = ({ title, value, data, color }) => (
  <div className="card">
    <h2>{title}</h2>
    <div className="value">{value ?? "--"}</div>

    <ResponsiveContainer width="100%" height={150}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
          dataKey="time"
          tickFormatter={() => ""}
          stroke="#ccc"
        />
        <YAxis stroke="#ccc" domain={["auto", "auto"]} />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={false}
          isAnimationActive={true}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

function App() {
  const [temperature, setTemperature] = useState(null);
  const [humidity, setHumidity] = useState(null);
  const [light, setLight] = useState(null);
  const [buzzer, setBuzzer] = useState(null);

  const [tempData, setTempData] = useState([]);
  const [humData, setHumData] = useState([]);
  const [lightData, setLightData] = useState([]);
  const [buzzerData, setBuzzerData] = useState([]);

  useEffect(() => {
    const sensors = [
      { path: "test1/temperature", setter: setTemperature, dataSetter: setTempData },
      { path: "test1/humidity", setter: setHumidity, dataSetter: setHumData },
      { path: "test1/led", setter: setLight, dataSetter: setLightData },
      { path: "test1/buzzer", setter: setBuzzer, dataSetter: setBuzzerData },
    ];

    sensors.forEach(({ path, setter, dataSetter }) => {
      const sensorRef = ref(db, path);
      onValue(sensorRef, (snapshot) => {
        const val = snapshot.val();
        setter(val);
        if (val !== null) updateData(dataSetter, val);
      });
    });
  }, []);

  return (
    <div className="container">
      <SensorCard
        title="Temperature"
        value={temperature}
        data={tempData}
        color="#ff4d4d"
      />
      <SensorCard
        title="Humidity"
        value={humidity}
        data={humData}
        color="#4da6ff"
      />
      <SensorCard
        title="Light"
        value={light}
        data={lightData}
        color="#ffd11a"
      />
      <SensorCard
        title="Buzzer"
        value={buzzer}
        data={buzzerData}
        color="#66ff66"
      />
    </div>
  );
}

export default App;