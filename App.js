import {useEffect, useMemo, useState} from 'react';
import './App.css';

const STORAGE_KEY = 'todolist.items';
const FILTERS = [
  {key: 'all', label: 'All'},
  {key: 'active', label: 'Active'},
  {key: 'completed', label: 'Completed'},
];

const createId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

function App() {
  const [text, setText] = useState('');
  const [todolist, setTodolist] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setTodolist(parsed);
        }
      } catch (error) {
        console.warn('Failed to parse saved todos', error);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todolist));
  }, [todolist]);

  const addItem = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      return;
    }
    const newTodoItem = {
      id: createId(),
      item: trimmed,
      done: false,
      createdAt: new Date().toISOString(),
    };
    setTodolist((prev) => [newTodoItem, ...prev]);
    setText('');
  };

  const toggleItem = (id) => {
    setTodolist((prev) =>
      prev.map((todo) => (todo.id === id ? {...todo, done: !todo.done} : todo)),
    );
  };

  const deleteItem = (id) => {
    setTodolist((prev) => prev.filter((todo) => todo.id !== id));
  };

  const clearCompleted = () => {
    setTodolist((prev) => prev.filter((todo) => !todo.done));
  };

  const onSubmit = (event) => {
    event.preventDefault();
    addItem();
  };

  const remainingCount = todolist.filter((todo) => !todo.done).length;
  const completedCount = todolist.length - remainingCount;

  const filteredTodos = useMemo(() => {
    if (filter === 'active') {
      return todolist.filter((todo) => !todo.done);
    }
    if (filter === 'completed') {
      return todolist.filter((todo) => todo.done);
    }
    return todolist;
  }, [filter, todolist]);

  return (
    <div className="App">
      <header className="app-header">
        <p className="eyebrow">Stay focused, one step at a time</p>
        <h1>To-Do List</h1>
        <p className="subtitle">
          Add tasks, track progress, and clear what is done. Everything syncs locally.
        </p>
      </header>

      <main className="card">
        <form className="adder" onSubmit={onSubmit}>
          <input
            type="text"
            placeholder="Add an item to your list"
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-label="Add a new to-do"
          />
          <button type="submit">Add</button>
        </form>

        <section className="stats">
          <div>
            <strong>{remainingCount}</strong> items left
          </div>
          <div>
            <strong>{completedCount}</strong> completed
          </div>
        </section>

        <section className="filters">
          {FILTERS.map((option) => (
            <button
              key={option.key}
              type="button"
              className={filter === option.key ? 'active' : ''}
              onClick={() => setFilter(option.key)}
            >
              {option.label}
            </button>
          ))}
          <button
            type="button"
            className="ghost"
            onClick={clearCompleted}
            disabled={completedCount === 0}
          >
            Clear completed
          </button>
        </section>

        <ul className="todo-list">
          {filteredTodos.length === 0 ? (
            <li className="empty-state">
              {filter === 'completed'
                ? 'No completed tasks yet.'
                : 'Your list is empty. Add a task to get started.'}
            </li>
          ) : (
            filteredTodos.map((todo) => (
              <li key={todo.id} className={todo.done ? 'completed' : ''}>
                <label>
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => toggleItem(todo.id)}
                  />
                  <span>{todo.item}</span>
                </label>
                <button type="button" onClick={() => deleteItem(todo.id)}>
                  Delete
                </button>
              </li>
            ))
          )}
        </ul>
      </main>
    </div>
  );
}

export default App;
