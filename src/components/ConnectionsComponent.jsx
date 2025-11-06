import React, { useEffect, useState, useMemo } from "react";
import { getDocs, query, where, onSnapshot } from "firebase/firestore";
import "../sass/ConnectionsComponent.scss";
import { getAllUsers, addConnection, connectionsRef, getStatus, getAllConnections } from "../api/FirestoreAPI";
import ConnectedUsers from "./common/ConnectedUsers";
import ConectedAllUsersImg from "../assets/ConectedAllUsersImg.svg";
import { AiOutlineNodeIndex } from "react-icons/ai";
import { GoDotFill } from "react-icons/go";
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from "react-router-dom";

export default function ConnectionsComponent({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [connectedUserIds, setConnectedUserIds] = useState([]);
  const [lastConnection, setLastConnection] = useState(null);
  const [connectedUsersPostedThisWeek, setConnectedUsersPostedThisWeek] = useState(0);
  let navigate = useNavigate();
  const [connectedUsers, setConnectedUsers] = useState([]);

  const [connectionsThisWeek, setConnectionsThisWeek] = useState(0);
  const otherUsers = users.filter(user => user.id !== currentUser?.id);

  const getCurrentUser = (id) => {
    addConnection(currentUser.id, id);
  };

  useEffect(() => {
    getAllUsers(setUsers);
    if (currentUser?.id) {
      getAllConnections(currentUser.id, setConnectedUsers);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser?.id) return;

    const q = query(connectionsRef, where("userID", "==", currentUser.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const connections = snapshot.docs.map(doc => doc.data());
      const targetIds = [...new Set(connections.map(conn => conn.targetId))];
      setConnectedUserIds(targetIds);

      const sorted = connections
        .filter(conn => conn.timestamp)
        .sort((a, b) => b.timestamp.seconds - a.timestamp.seconds);

      if (sorted.length > 0) {
        const lastConn = sorted[0];
        const targetUser = users.find(u => u.id === lastConn.targetId);
        setLastConnection({
          name: targetUser?.name || "Unknown",
          time: lastConn.timestamp?.toDate ? lastConn.timestamp.toDate() : new Date(lastConn.timestamp),
        });
      }

      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const recentConnections = connections.filter(conn => {
        const ts = conn.timestamp?.toDate ? conn.timestamp.toDate() : new Date(conn.timestamp);
        return ts >= oneWeekAgo;
      });
      setConnectionsThisWeek(recentConnections.length);
    });

    return () => unsubscribe();
  }, [currentUser, users]);

  useEffect(() => {
    if (!currentUser?.id || connectedUserIds.length === 0) return;

    const unsubscribe = getStatus((allPosts) => {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const recentPosts = allPosts.filter(post => {
        const postTime = post.timestamp?.toDate ? post.timestamp.toDate() : new Date(post.timestamp);
        return postTime >= oneWeekAgo;
      });

      const uniqueUserIDs = [...new Set(
        recentPosts
          .filter(post => connectedUserIds.includes(post.userID))
          .map(post => post.userID)
      )];

      setConnectedUsersPostedThisWeek(uniqueUserIDs.length);
    });

    return () => unsubscribe();
  }, [currentUser, connectedUserIds]);

  const allConnected = useMemo(() => {
    if (!otherUsers.length) return false;
    const uniqueIds = new Set(connectedUserIds);
    return otherUsers.every(u => uniqueIds.has(u.id));
  }, [otherUsers, connectedUserIds]);

  return (
    <div className="connections-main">
      <div className="left-card-connections">

        <div className="data-connections-container">

          <div className="left-card-connections-title-first-block">
            All connections</div>
          <div className="left-card-connections-subtitle ">
            Connected {connectedUserIds.length} users</div>
          <button className="button-see-all-connections"
            onClick={() => navigate("/contacts", { state: { connectedUsers } })}>
            See all my connections</button>

        </div>

        <div className="data-connections-container">

          <div className="left-card-connections-title">
            Connections details</div>
          <div className="left-card-connections-subtitle ">
            {connectionsThisWeek === 0
              ? "No new connections this week"
              : `Connections increased this week: ${connectionsThisWeek}`}</div>
        </div>


        <div className="data-connections-container">

          <div className="left-card-connections-title">Recent activity</div>
          <div className="left-card-connections-subtitle">
            {connectedUsersPostedThisWeek === 0
              ? "No connected users posted this week"
              : `${connectedUsersPostedThisWeek} connected users posted this week`}
          </div>
        </div>

        <div className="data-connections-container">

          <div className="left-card-connections-title">
            Recently connected</div>
          {lastConnection ? (

            <div className="user-recently-added">
              <div>{lastConnection.name}</div>

              <div>{formatDistanceToNow(lastConnection.time,
                { addSuffix: true })}</div>
            </div>
          ) : (
            <div className="user-recently-added">
              No recent connections
            </div>
          )}
        </div>










      </div>

      <div className="connections-container">
        <div className="row-card-connections">
          {otherUsers.map(user => (
            <ConnectedUsers
              key={user.id}
              user={user}
              getCurrentUser={getCurrentUser}
              currentUser={currentUser}
            />
          ))}
        </div>

        {allConnected && (
          <div className="all-connected-message">
            <img
              src={ConectedAllUsersImg}
              alt="No data img"
              className='no-data-to-see-img'
            />
            <p className="no-data-to-see-in-the-page">You've connected with all users!</p>
          </div>
        )}
      </div>
    </div>
  );
}