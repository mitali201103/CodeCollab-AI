import './RunPane.css';

function RunPane({ output, onClear }) {
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  return (
    <div className="run-pane">
      <div className="run-pane-header">
        <span>Console Output</span>
        <button onClick={onClear} className="btn-clear">Clear</button>
      </div>
      <div className="run-pane-content">
        {output.length === 0 ? (
          <div className="empty-state">
            Click "Run" to execute your code
          </div>
        ) : (
          output.map((item, index) => (
            <div key={index} className={`output-line output-${item.level}`}>
              <span className="output-time">{formatTimestamp(item.timestamp)}</span>
              <span className="output-text">{item.text}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default RunPane;
