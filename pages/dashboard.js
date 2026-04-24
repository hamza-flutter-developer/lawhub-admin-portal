import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, updateDoc, collection, getDocs } from 'firebase/firestore';
import { auth, db, ADMIN_EMAIL, COLLECTIONS, VERIFICATION_STATUS } from '../firebase.config';
import Link from 'next/link';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState([]);
  const [lawyers, setLawyers] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [message, setMessage] = useState({ type: '', text: '' });
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser || currentUser.email !== ADMIN_EMAIL) {
        router.push('/');
        return;
      }
      setUser(currentUser);
      loadData();
    });

    return () => unsubscribe();
  }, [router]);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadPendingSubmissions(),
        loadAllLawyers(),
        loadAllUsers()
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
      setMessage({ type: 'error', text: 'Failed to load data' });
    } finally {
      setLoading(false);
    }
  };

  const loadPendingSubmissions = async () => {
    try {
      const adminDocRef = doc(db, COLLECTIONS.LAWYERS_LICENSE, ADMIN_EMAIL);
      const adminDoc = await getDoc(adminDocRef);

      if (!adminDoc.exists()) {
        setSubmissions([]);
        return;
      }

      const data = adminDoc.data();
      const allSubmissions = [];
      const counter = data.counter || 0;

      for (let i = 1; i <= counter; i++) {
        const lawyerKey = `Lawyer${i}`;
        if (data[lawyerKey]) {
          allSubmissions.push({
            index: i,
            ...data[lawyerKey]
          });
        }
      }

      setSubmissions(allSubmissions);
    } catch (error) {
      console.error('Error loading submissions:', error);
    }
  };

  const loadAllLawyers = async () => {
    try {
      const lawyersRef = collection(db, COLLECTIONS.LAWYERS);
      const snapshot = await getDocs(lawyersRef);
      const lawyersList = [];
      snapshot.forEach((doc) => {
        lawyersList.push({
          id: doc.id,
          ...doc.data()
        });
      });
      setLawyers(lawyersList);
    } catch (error) {
      console.error('Error loading lawyers:', error);
    }
  };

  const loadAllUsers = async () => {
    try {
      const usersRef = collection(db, COLLECTIONS.USERS);
      const snapshot = await getDocs(usersRef);
      const usersList = [];
      snapshot.forEach((doc) => {
        usersList.push({
          id: doc.id,
          ...doc.data()
        });
      });
      setUsers(usersList);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const approveLawyer = async (lawyerEmail, index) => {
    try {
      setLoading(true);
      
      // Update lawyer status
      const lawyerRef = doc(db, COLLECTIONS.LAWYERS, lawyerEmail);
      await updateDoc(lawyerRef, {
        'isVerified': VERIFICATION_STATUS.VERIFIED
      });

      // Update in LawyersLicense collection
      const adminDocRef = doc(db, COLLECTIONS.LAWYERS_LICENSE, ADMIN_EMAIL);
      await updateDoc(adminDocRef, {
        [`Lawyer${index}.status`]: 'Verified'
      });

      // Send notification
      await sendNotification(lawyerEmail, 'Your license has been verified! You now have full access.');

      setMessage({ type: 'success', text: 'Lawyer approved successfully!' });
      await loadData();
    } catch (error) {
      console.error('Error approving lawyer:', error);
      setMessage({ type: 'error', text: 'Failed to approve lawyer' });
    } finally {
      setLoading(false);
    }
  };

  const rejectLawyer = async (lawyerEmail, index) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      setLoading(true);
      
      // Update lawyer status
      const lawyerRef = doc(db, COLLECTIONS.LAWYERS, lawyerEmail);
      await updateDoc(lawyerRef, {
        'isVerified': VERIFICATION_STATUS.NOT_VERIFIED
      });

      // Update in LawyersLicense collection
      const adminDocRef = doc(db, COLLECTIONS.LAWYERS_LICENSE, ADMIN_EMAIL);
      await updateDoc(adminDocRef, {
        [`Lawyer${index}.status`]: 'Rejected'
      });

      // Send notification
      await sendNotification(lawyerEmail, `Your license verification was rejected. Reason: ${reason}`);

      setMessage({ type: 'success', text: 'Lawyer rejected successfully!' });
      await loadData();
    } catch (error) {
      console.error('Error rejecting lawyer:', error);
      setMessage({ type: 'error', text: 'Failed to reject lawyer' });
    } finally {
      setLoading(false);
    }
  };

  const sendNotification = async (lawyerEmail, message) => {
    try {
      const notificationRef = doc(db, COLLECTIONS.LAWYERS_NOTIFICATIONS, lawyerEmail);
      const notificationDoc = await getDoc(notificationRef);
      
      let counter = 1;
      if (notificationDoc.exists()) {
        counter = (notificationDoc.data().counter || 0) + 1;
      }

      await updateDoc(notificationRef, {
        [`Notification${counter}`]: [
          { userID: ADMIN_EMAIL },
          { type: message },
          { isSeen: false }
        ],
        counter: counter
      }, { merge: true });
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const pendingSubmissions = submissions.filter(s => s.status === 'Submitted');
  const verifiedLawyers = lawyers.filter(l => l.isVerified === VERIFICATION_STATUS.VERIFIED);
  const pendingLawyers = lawyers.filter(l => l.isVerified === VERIFICATION_STATUS.SUBMITTED);

  if (loading && !user) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ color: 'white', fontSize: '32px' }}>LawHub Admin Dashboard</h1>
        <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
      </div>

      {message.text && (
        <div className={message.type === 'success' ? 'success' : 'error'}>
          {message.text}
        </div>
      )}

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div className="card">
          <h3 style={{ marginBottom: '8px', color: '#6b7280' }}>Pending Submissions</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#667eea' }}>{pendingSubmissions.length}</p>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '8px', color: '#6b7280' }}>Verified Lawyers</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>{verifiedLawyers.length}</p>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '8px', color: '#6b7280' }}>Total Users</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#764ba2' }}>{users.length}</p>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '8px', color: '#6b7280' }}>Total Lawyers</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>{lawyers.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', borderBottom: '2px solid #e5e7eb' }}>
          <button
            onClick={() => setActiveTab('pending')}
            className="btn"
            style={{
              background: activeTab === 'pending' ? '#667eea' : 'transparent',
              color: activeTab === 'pending' ? 'white' : '#6b7280',
              border: 'none',
              borderRadius: '0',
              borderBottom: activeTab === 'pending' ? '2px solid #667eea' : 'none'
            }}
          >
            Pending Submissions ({pendingSubmissions.length})
          </button>
          <button
            onClick={() => setActiveTab('lawyers')}
            className="btn"
            style={{
              background: activeTab === 'lawyers' ? '#667eea' : 'transparent',
              color: activeTab === 'lawyers' ? 'white' : '#6b7280',
              border: 'none',
              borderRadius: '0',
              borderBottom: activeTab === 'lawyers' ? '2px solid #667eea' : 'none'
            }}
          >
            All Lawyers ({lawyers.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className="btn"
            style={{
              background: activeTab === 'users' ? '#667eea' : 'transparent',
              color: activeTab === 'users' ? 'white' : '#6b7280',
              border: 'none',
              borderRadius: '0',
              borderBottom: activeTab === 'users' ? '2px solid #667eea' : 'none'
            }}
          >
            All Users ({users.length})
          </button>
        </div>

        {/* Pending Submissions Tab */}
        {activeTab === 'pending' && (
          <div>
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
              </div>
            ) : pendingSubmissions.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>No pending submissions</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Lawyer Email</th>
                      <th>Bar Council</th>
                      <th>License Number</th>
                      <th>Court Enrollment</th>
                      <th>Submitted Date</th>
                      <th>License Image</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingSubmissions.map((submission) => (
                      <tr key={submission.index}>
                        <td>{submission.lawyerId}</td>
                        <td>{submission.barCouncil}</td>
                        <td>{submission.licenseNumber}</td>
                        <td>{submission.courtEnrollment}</td>
                        <td>{submission.dateTime}</td>
                        <td>
                          {submission.licenseImage && (
                            <a href={submission.licenseImage} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>
                              View Image
                            </a>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              onClick={() => approveLawyer(submission.lawyerId, submission.index)}
                              className="btn btn-success"
                              style={{ padding: '8px 16px', fontSize: '14px' }}
                              disabled={loading}
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => rejectLawyer(submission.lawyerId, submission.index)}
                              className="btn btn-danger"
                              style={{ padding: '8px 16px', fontSize: '14px' }}
                              disabled={loading}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* All Lawyers Tab */}
        {activeTab === 'lawyers' && (
          <div>
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
              </div>
            ) : lawyers.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>No lawyers found</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Name</th>
                      <th>Status</th>
                      <th>Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lawyers.map((lawyer) => (
                      <tr key={lawyer.id}>
                        <td>{lawyer.id}</td>
                        <td>{lawyer.name || 'N/A'}</td>
                        <td>
                          <span className={`badge ${
                            lawyer.isVerified === VERIFICATION_STATUS.VERIFIED ? 'badge-success' :
                            lawyer.isVerified === VERIFICATION_STATUS.SUBMITTED ? 'badge-warning' :
                            'badge-danger'
                          }`}>
                            {lawyer.isVerified || 'Not Verified'}
                          </span>
                        </td>
                        <td>{lawyer.phone || 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* All Users Tab */}
        {activeTab === 'users' && (
          <div>
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
              </div>
            ) : users.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>No users found</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Name</th>
                      <th>Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.name || 'N/A'}</td>
                        <td>{user.phone || 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
