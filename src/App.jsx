import React, { useState } from "react";
import "./App.css";
import { WORD_CATEGORIES } from "./data/words";
import { Trash2, ShieldAlert, Sparkles, MessageCircle, Vote, AlertCircle, Grid, RotateCcw } from "lucide-react";
import confetti from "canvas-confetti";

export default function App() {
  const [gameState, setGameState] = useState("SETUP");
  const [players, setPlayers] = useState(["", "", ""]);
  const [errorMessage, setErrorMessage] = useState("");

  const [selectedCategories, setSelectedCategories] = useState(
    WORD_CATEGORIES ? WORD_CATEGORIES.map((c) => c.id) : []
  );

  const [showCategoryToImposter, setShowCategoryToImposter] = useState(true);
  const [showHintToImposter, setShowHintToImposter] = useState(false);

  const [imposterIndex, setImposterIndex] = useState(null);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [secretData, setSecretData] = useState({ secret: "", hint: "" });
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState(null);
  const [isWordRevealed, setIsWordRevealed] = useState(false);

  const [votes, setVotes] = useState({});
  const [votingPlayerIdx, setVotingPlayerIdx] = useState(0);

  const handleToggleCategory = (catId) => {
    if (selectedCategories.includes(catId)) {
      if (selectedCategories.length === 1) {
        setErrorMessage("At least one category must be selected!");
        return;
      }
      setSelectedCategories((prev) => prev.filter((id) => id !== catId));
    } else {
      setSelectedCategories((prev) => [...prev, catId]);
    }
    setErrorMessage("");
  };

  const handleSelectAllCategories = () => {
    if (selectedCategories.length === WORD_CATEGORIES.length) {
      setSelectedCategories([WORD_CATEGORIES[0].id]);
    } else {
      setSelectedCategories(WORD_CATEGORIES.map((c) => c.id));
    }
    setErrorMessage("");
  };

  const handlePlayerNameChange = (index, newName) => {
    const updatedPlayers = [...players];
    updatedPlayers[index] = newName;
    setPlayers(updatedPlayers);
    setErrorMessage("");
  };

  const handleAddPlayer = () => {
    if (players.length >= 10) {
      setErrorMessage("Maximum limit of 10 players reached.");
      return;
    }
    setPlayers((prev) => [...prev, ""]);
    setErrorMessage("");
  };

  const handleRemovePlayer = (idx) => {
    if (players.length > 3) {
      setPlayers((prev) => prev.filter((_, i) => i !== idx));
      setErrorMessage("");
    }
  };

  const hasEmptyPlayerNames = players.some((name) => !name.trim());

  const startGame = () => {
    if (hasEmptyPlayerNames) {
      setErrorMessage("Please enter names for all players before starting!");
      return;
    }

    if (selectedCategories.length === 0) {
      setErrorMessage("Please select at least one category!");
      return;
    }

    const trimmedPlayers = players.map((p) => p.trim());
    const randomImposter = Math.floor(Math.random() * trimmedPlayers.length);
    const activeCats = WORD_CATEGORIES.filter((c) => selectedCategories.includes(c.id));
    const cat = activeCats[Math.floor(Math.random() * activeCats.length)] || WORD_CATEGORIES[0];
    const wordObj = cat.words[Math.floor(Math.random() * cat.words.length)];

    setImposterIndex(randomImposter);
    setCurrentCategory(cat.name);
    setSecretData(wordObj);
    setVotes({});
    setErrorMessage("");
    setGameState("SELECT_PLAYER");
  };

  const handleResetWord = () => {
    const trimmedPlayers = players.map((p) => p.trim());
    const randomImposter = Math.floor(Math.random() * trimmedPlayers.length);
    const activeCats = WORD_CATEGORIES.filter((c) => selectedCategories.includes(c.id));
    const cat = activeCats[Math.floor(Math.random() * activeCats.length)] || WORD_CATEGORIES[0];
    const wordObj = cat.words[Math.floor(Math.random() * cat.words.length)];

    setImposterIndex(randomImposter);
    setCurrentCategory(cat.name);
    setSecretData(wordObj);
    setIsWordRevealed(false);
    setGameState("SELECT_PLAYER");
  };

  const handleVoteSubmit = (targetIdx) => {
    const updatedVotes = { ...votes, [votingPlayerIdx]: targetIdx };
    setVotes(updatedVotes);

    if (votingPlayerIdx + 1 < players.length) {
      setVotingPlayerIdx(votingPlayerIdx + 1);
    } else {
      setGameState("RESULTS");
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
    }
  };

  const getVoteCounts = () => {
    const counts = Array(players.length).fill(0);
    Object.values(votes).forEach((targetIdx) => {
      if (targetIdx !== undefined && targetIdx !== null) {
        counts[targetIdx]++;
      }
    });
    return counts;
  };

  const voteCounts = getVoteCounts();
  const maxVotes = Math.max(...voteCounts);
  const topVotedIndices = players
    .map((_, idx) => (voteCounts[idx] === maxVotes && maxVotes > 0 ? idx : null))
    .filter((val) => val !== null);

  const isImposterCaught = topVotedIndices.length === 1 && topVotedIndices[0] === imposterIndex;

  return (
    <div className="game-container">
      <div className="glow-orb-top" />
      <div className="glow-orb-bottom" />

      {/* SETUP SCREEN */}
      {gameState === "SETUP" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", margin: "auto 0", zIndex: 10 }}>
          <div style={{ textAlign: "center" }}>
            <h1 className="title-gradient">Set up game</h1>
            <p className="subtitle">Configure before starting</p>
          </div>

          <div className="glass-card">
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", fontWeight: 600, color: "rgba(216, 180, 254, 0.8)" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                <Sparkles size={14} color="#c084fc" /> Players
              </span>
              <span>{players.length} / 10</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {players.map((p, idx) => (
                <div
                  key={idx}
                  className="player-row"
                  style={{
                    borderColor: !p.trim() ? "rgba(239, 68, 68, 0.4)" : "rgba(88, 28, 135, 0.3)"
                  }}
                >
                  <span className="badge-number">{idx + 1}</span>
                  <input
                    type="text"
                    value={p}
                    placeholder={`Player ${idx + 1}`}
                    onChange={(e) => handlePlayerNameChange(idx, e.target.value)}
                    style={{
                      flex: 1,
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      color: "#f3e8ff",
                      fontWeight: 600,
                      fontSize: "0.875rem"
                    }}
                  />
                  {players.length > 3 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePlayer(idx)}
                      style={{ background: "none", border: "none", cursor: "pointer", padding: "0.25rem" }}
                    >
                      <Trash2 size={16} color="rgba(192, 132, 252, 0.6)" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleAddPlayer}
              className="btn-secondary"
              style={{ width: "100%", padding: "0.625rem", marginTop: "0.25rem" }}
            >
              + Add Player Slot
            </button>
          </div>

          <div className="glass-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.75rem", fontWeight: 600, color: "rgba(216, 180, 254, 0.8)" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                <Grid size={14} color="#c084fc" /> Categories
              </span>
              <button
                type="button"
                onClick={handleSelectAllCategories}
                style={{ background: "none", border: "none", color: "#f0abfc", cursor: "pointer", fontSize: "0.75rem", fontWeight: 600 }}
              >
                {selectedCategories.length === WORD_CATEGORIES.length ? "Deselect All" : "Select All"}
              </button>
            </div>

            <div className="category-grid">
              {WORD_CATEGORIES.map((cat) => {
                const isSelected = selectedCategories.includes(cat.id);
                return (
                  <div
                    key={cat.id}
                    className={`category-card ${isSelected ? "selected" : ""}`}
                    onClick={() => handleToggleCategory(cat.id)}
                  >
                    <span className="category-icon">{cat.icon || "📁"}</span>
                    <span className="category-label">{cat.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-card">
            <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer" }}>
              <span>Imposter sees category</span>
              <input
                type="checkbox"
                checked={showCategoryToImposter}
                onChange={(e) => setShowCategoryToImposter(e.target.checked)}
                className="checkbox-custom"
              />
            </label>
            <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer" }}>
              <span>Show imposter a hint</span>
              <input
                type="checkbox"
                checked={showHintToImposter}
                onChange={(e) => setShowHintToImposter(e.target.checked)}
                className="checkbox-custom"
              />
            </label>
          </div>

          {errorMessage && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", color: "#f87171", fontSize: "0.75rem", fontWeight: 600 }}>
              <AlertCircle size={14} />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            onClick={startGame}
            disabled={hasEmptyPlayerNames || selectedCategories.length === 0}
            className="btn-primary"
            style={{
              opacity: hasEmptyPlayerNames || selectedCategories.length === 0 ? 0.5 : 1,
              cursor: hasEmptyPlayerNames || selectedCategories.length === 0 ? "not-allowed" : "pointer"
            }}
          >
            ▷ Start Game
          </button>
        </div>
      )}

      {/* SELECT PLAYER SCREEN */}
      {gameState === "SELECT_PLAYER" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", margin: "auto 0", zIndex: 10, textAlign: "center" }}>
          <div>
            <h2 className="title-gradient">Players</h2>
            <p className="subtitle" style={{ marginTop: "0.25rem" }}>Tap your name to reveal your secret, then pass device.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.875rem" }}>
            {players.map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCurrentPlayerIdx(idx);
                  setIsWordRevealed(false);
                  setGameState("REVEAL_WORD");
                }}
                className="btn-player-select"
              >
                <div className="avatar-circle">{p.trim()[0]?.toUpperCase() || "P"}</div>
                <span style={{ fontWeight: 700, fontSize: "0.875rem" }}>{p.trim()}</span>
              </button>
            ))}
          </div>
          <button onClick={() => setGameState("DISCUSS")} className="btn-primary" style={{ marginTop: "1rem" }}>
            Everyone Has Seen Word
          </button>
        </div>
      )}

      {/* REVEAL WORD SCREEN */}
      {gameState === "REVEAL_WORD" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem", margin: "auto 0", zIndex: 10, textAlign: "center" }}>
          <p style={{ color: "rgba(216, 180, 254, 0.8)", fontSize: "0.875rem" }}>
            The word for <span style={{ color: "#f0abfc", fontWeight: 700 }}>{players[currentPlayerIdx]?.trim()}</span>
          </p>

          {!isWordRevealed ? (
            <div onClick={() => setIsWordRevealed(true)} className="reveal-box">
              <p style={{ color: "#f0abfc", fontWeight: 600, fontSize: "0.875rem" }}>👆 Tap the box to reveal</p>
            </div>
          ) : (
            <div className="glass-card" style={{ width: "100%", padding: "2rem", alignItems: "center", gap: "1rem" }}>
              {currentPlayerIdx === imposterIndex ? (
                <>
                  <div style={{ width: "5rem", height: "5rem", borderRadius: "1rem", backgroundColor: "rgba(69, 10, 10, 0.5)", border: "2px solid #ef4444", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <ShieldAlert size={40} color="#f87171" />
                  </div>
                  <h3 style={{ color: "#f87171", fontSize: "1.5rem", fontWeight: 900 }}>You are the Imposter!</h3>
                  <p className="subtitle">Blend in! You don't have a word.</p>
                  {showCategoryToImposter && <span className="pill-tag">Category: {currentCategory}</span>}
                  {showHintToImposter && <span className="pill-tag" style={{ color: "#f0abfc" }}>Hint: {secretData.hint}</span>}
                </>
              ) : (
                <>
                  <p className="subtitle">Your Word</p>
                  <h3 className="title-gradient" style={{ fontSize: "2rem" }}>{secretData.secret}</h3>
                  <span className="pill-tag">Category: {currentCategory}</span>
                </>
              )}
            </div>
          )}

          {isWordRevealed && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", width: "100%" }}>
              <button onClick={() => setGameState("SELECT_PLAYER")} className="btn-secondary" style={{ width: "100%", padding: "1rem" }}>
                Got it!
              </button>
              <button
                onClick={handleResetWord}
                className="btn-secondary"
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                  color: "#f87171",
                  borderColor: "rgba(239, 68, 68, 0.3)",
                  background: "rgba(239, 68, 68, 0.1)"
                }}
              >
                <RotateCcw size={16} /> Reset & Change Word
              </button>
            </div>
          )}
        </div>
      )}

      {/* DISCUSS SCREEN */}
      {gameState === "DISCUSS" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem", margin: "auto 0", zIndex: 10, textAlign: "center" }}>
          <div className="glass-card" style={{ width: "6rem", height: "6rem", borderRadius: "1.5rem", alignItems: "center", justifyContent: "center" }}>
            <MessageCircle size={48} color="#f0abfc" />
          </div>
          <div>
            <h2 className="title-gradient">Discuss!</h2>
            <p className="subtitle" style={{ marginTop: "0.5rem", maxWidth: "18rem" }}>
              Everyone gives a clue about their secret word in Malayalam. Spot the imposter!
            </p>
          </div>
          <button onClick={() => { setVotingPlayerIdx(0); setGameState("VOTE"); }} className="btn-primary" style={{ marginTop: "1rem" }}>
            Ready to Vote
          </button>
        </div>
      )}

      {/* VOTING SCREEN */}
      {gameState === "VOTE" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", margin: "auto 0", zIndex: 10 }}>
          <div style={{ textAlign: "center" }}>
            <p className="subtitle">Voting Turn ({votingPlayerIdx + 1}/{players.length})</p>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 900, color: "#f0abfc" }}>{players[votingPlayerIdx]?.trim()}</h2>
            <p className="subtitle" style={{ marginTop: "0.25rem" }}>Who do you think is the Imposter?</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {players.map((p, idx) => {
              if (idx === votingPlayerIdx) return null;
              return (
                <button key={idx} onClick={() => handleVoteSubmit(idx)} className="player-row" style={{ cursor: "pointer", fontWeight: 700 }}>
                  <span className="badge-number">{p.trim()[0]?.toUpperCase() || "P"}</span>
                  <span>{p.trim()}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* RESULT SCREEN */}
      {gameState === "RESULTS" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.25rem", margin: "auto 0", zIndex: 10, textAlign: "center", width: "100%" }}>
          <div>
            <span className={`result-status ${isImposterCaught ? "caught" : "escaped"}`}>
              {isImposterCaught ? "Imposter Caught!" : "Imposter Escaped!"}
            </span>
            <p className="subtitle" style={{ marginTop: "0.75rem" }}>The imposter was</p>
            <h2 style={{ fontSize: "2rem", fontWeight: 900, color: "#f87171" }}>
              {players[imposterIndex]?.trim()}
            </h2>
          </div>

          <div className="glass-card" style={{ width: "100%", padding: "1.25rem", alignItems: "center" }}>
            <p className="subtitle">Secret Word</p>
            <p style={{ fontSize: "1.5rem", fontWeight: 900, color: "#f3e8ff" }}>{secretData.secret}</p>
          </div>

          <div className="glass-card" style={{ width: "100%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
              <Vote size={14} color="#c084fc" />
              <p className="subtitle">Voting Results</p>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "0.25rem" }}>
              {players.map((p, idx) => {
                const count = voteCounts[idx];
                const isTopVoted = topVotedIndices.includes(idx);
                return (
                  <div key={idx} className={`vote-card ${isTopVoted ? "top-voted" : ""}`}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <span className="badge-number">{idx + 1}</span>
                      <span style={{ fontWeight: 700, fontSize: "0.875rem", color: idx === imposterIndex ? "#f87171" : "#f3e8ff" }}>
                        {p.trim()} {idx === imposterIndex && "(Imposter)"}
                      </span>
                    </div>
                    <span className="vote-count-badge">
                      {count} {count === 1 ? "vote" : "votes"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <button onClick={() => setGameState("SETUP")} className="btn-primary" style={{ marginTop: "0.25rem" }}>
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}