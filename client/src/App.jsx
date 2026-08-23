import { useState, useEffect, useRef, useCallback } from "react";

const FETCH_URL = "http://localhost:3000";

export default function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState(0);
  const buttomRef = useRef(null); // currently not assigned

   // Prevent multiple requests immediately
  const loadingRef = useRef(false);
  const isIntersectingRef = useRef(false);
  
  const loadUsers = useCallback(async function () {
    if (loadingRef.current) {
      return;
    }
    if (!hasMore) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${FETCH_URL}/api/users?cursor=${cursor}&limit=10`);
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }
      const data = await response.json();
      const a = data.users;
      const b = data.nextCursor;
      const c = data.hasMore;
      console.log(a, b, c);
      setUsers(prev => [...prev, ...a]);
      setCursor(b);
      setHasMore(c);
    } catch (err) {
      // console.log(err.message);
      setError(err.message);
    } finally {
      setLoading(false);

      //relese lock
      loadingRef.current = false;
    }
  }, [cursor, hasMore]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => { 
      isIntersectingRef.current = entries[0].isIntersecting;
      if (isIntersectingRef.current) { // if end reached or this hidden element is being exposed in next future
        loadUsers();
      }
    }, { rootMargin: "0px"} );
    // start observing on every render of the App component
    if (buttomRef.current) observer.observe(buttomRef.current);
    // cleanup
    return () => observer.disconnect();
  }, [loadUsers]);

  // Initial Load
  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="app">
      <h1>Users</h1>

        
        <div className="user-list">
          {
            users.map((user) => (<div className="user" key={user.userId}>{user.userName} {user.userId} {user.userEmail} </div>))
          }
        </div>

        {loading && <p>Loading...</p>}
        {error && <p className="error">{error}</p>}

        <div ref={buttomRef} className="bottom"></div> 
    </div>
  )
  // when  enters the view port it loads(). the IntersectionObserver will observe
}
