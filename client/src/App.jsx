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
  
  const loadUsers = useCallback(async function () {
    if (loadingRef.current) {
      return;
    }
    if (!hasMore) return;
    loadingRef.current = true;
    try {
      setLoading(true);
      setError(null);
      const responseObject = await fetch(`${FETCH_URL}/api/users?cursor=${cursor}&limit=10`);
      if (!responseObject.ok) {
        throw new Error(`HTTP error: ${responseObject.status}`);
      }
      const resultObject = await responseObject.json();
      const a = resultObject.users;
      const b = resultObject.nextCursor;
      const c = resultObject.hasMore;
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
      const entry = entries[0];
      if (entry.isIntersecting) { // if end reached or this hidden element is being exposed in next future
        loadUsers();
      }
    }, { rootMargin: "0px"} );
    // start observing on every render of the App component
    if (buttomRef.current) observer.observe(buttomRef.current);
    // cleanup
    return () => observer.disconnect();
  }, [loadUsers]);

  useEffect(() => {
    loadUsers();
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