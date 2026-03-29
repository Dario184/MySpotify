import React, { useState, useRef } from 'react';
import '../styles/SearchBar.css';

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState('');
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim()) onSearch(value.trim());
  };

  const handleClear = () => {
    setValue('');
    inputRef.current?.focus();
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <div className="search-input-wrap">
        <span className="search-icon">🔍</span>
        <input
          ref={inputRef}
          type="text"
          className="search-input"
          placeholder="Cerca canzoni, artisti, album…"
          value={value}
          onChange={e => setValue(e.target.value)}
          disabled={loading}
          autoComplete="off"
          spellCheck="false"
        />
        {value && (
          <button type="button" className="clear-btn" onClick={handleClear}>✕</button>
        )}
      </div>
      <button type="submit" className="search-btn" disabled={loading || !value.trim()}>
        {loading ? <span className="btn-spinner" /> : 'Cerca'}
      </button>
    </form>
  );
}
