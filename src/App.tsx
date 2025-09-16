import React, { useState, useEffect } from "react";

type Medicine = {
  name: string;
  time: string;
  taken: boolean;
};

export default function App() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [newMedName, setNewMedName] = useState("");
  const [newMedTime, setNewMedTime] = useState("");
  const [history, setHistory] = useState<{ [date: string]: boolean }>({});
  const [streak, setStreak] = useState(0);

  // 薬を追加
  const handleAddMedicine = () => {
    if (newMedName && newMedTime) {
      setMedicines([
        ...medicines,
        { name: newMedName, time: newMedTime, taken: false }
      ]);
      setNewMedName("");
      setNewMedTime("");
    }
  };

  // 薬を「飲んだ」にする
  const handleTakeMedicine = (index: number) => {
    const updated = [...medicines];
    updated[index].taken = true;
    setMedicines(updated);

    const today = new Date().toLocaleDateString();
    setHistory((prev) => {
      if (!prev[today]) {
        const newHistory = { ...prev, [today]: true };
        const newStreak = Object.keys(newHistory).length;
        setStreak(newStreak);
        return newHistory;
      }
      return prev;
    });
  };

  // 薬を削除（確認ダイアログ）
  const handleDeleteMedicine = (index: number) => {
    const confirmDelete = window.confirm("本当にこの薬を削除しますか？");
    if (confirmDelete) {
      const deleteConfirm = window.confirm("削除しますか？残す場合はキャンセルしてください");
      if (deleteConfirm) {
        setMedicines(medicines.filter((_, i) => i !== index));
      }
    }
  };

  // 通知（音声＋アラート）
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`;

      medicines.forEach((med) => {
        if (med.time === currentTime && !med.taken) {
          alert(`「${med.name}」を飲む時間です！`);
          const speech = new SpeechSynthesisUtterance(
            "もうすぐお薬の時間です。"
          );
          speech.lang = "ja-JP";
          window.speechSynthesis.speak(speech);
        }
      });
    }, 60000);
    return () => clearInterval(timer);
  }, [medicines]);

  // カレンダー風連続日数表示
  const renderCalendar = () => {
    const dates = Object.keys(history).sort();
    return (
      <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", marginTop: "10px" }}>
        {dates.map((date) => (
          <div
            key={date}
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "50%",
              background: history[date] ? "#4caf50" : "#ccc",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: "12px",
              fontWeight: "bold"
            }}
            title={date}
          >
            {new Date(date).getDate()}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>お薬リマインダー💊</h1>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="薬の名前"
          value={newMedName}
          onChange={(e) => setNewMedName(e.target.value)}
          style={{ marginRight: "10px", padding: "5px", borderRadius: "5px", border: "1px solid #ccc" }}
        />
        <input
          type="time"
          value={newMedTime}
          onChange={(e) => setNewMedTime(e.target.value)}
          style={{ marginRight: "10px", padding: "5px", borderRadius: "5px", border: "1px solid #ccc" }}
        />
        <button
          onClick={handleAddMedicine}
          style={{ padding: "5px 10px", borderRadius: "5px", cursor: "pointer" }}
        >
          追加
        </button>
      </div>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {medicines.map((med, index) => (
          <li
            key={index}
            style={{
              margin: "10px 0",
              padding: "10px",
              borderRadius: "12px",
              background: med.taken ? "#d4f7d4" : "#f7f7f7",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <div>
              {med.name}（{med.time}）
              {med.taken && <span style={{ marginLeft: "10px" }}>✅</span>}
            </div>
            <div>
              {!med.taken && (
                <button
                  onClick={() => handleTakeMedicine(index)}
                  style={{ marginRight: "10px", borderRadius: "5px", cursor: "pointer" }}
                >
                  飲んだ！
                </button>
              )}
              <button
                onClick={() => handleDeleteMedicine(index)}
                style={{ borderRadius: "5px", cursor: "pointer", background: "#ff6961", color: "#fff" }}
              >
                削除
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div style={{ marginTop: "20px", fontSize: "18px" }}>
        連続達成日数：{streak}日 🎉
        {renderCalendar()}
      </div>
    </div>
  );
}

