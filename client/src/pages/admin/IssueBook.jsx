import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { Search, User, Book, CheckCircle } from 'lucide-react';
import Button from '../../components/ui/Button';

const IssueBook = () => {
  const [memberSearch, setMemberSearch] = useState('');
  const [bookSearch, setBookSearch] = useState('');
  
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [successResult, setSuccessResult] = useState(null);

  useEffect(() => {
    const fetchMembers = async () => {
      if (memberSearch.length < 2) {
        setMembers([]);
        return;
      }
      try {
        const res = await api.get(`/members?search=${memberSearch}`);
        const memberData = res.data.data;
        setMembers(Array.isArray(memberData) ? memberData : memberData?.members || []);
      } catch (error) {
        console.error(error);
      }
    };
    
    const timer = setTimeout(() => {
      fetchMembers();
    }, 300);
    return () => clearTimeout(timer);
  }, [memberSearch]);

  useEffect(() => {
    const fetchBooks = async () => {
      if (bookSearch.length < 2) {
        setBooks([]);
        return;
      }
      try {
        const res = await api.get(`/books?search=${bookSearch}`);
        const booksData = res.data.data;
        const availableBooks = (Array.isArray(booksData) ? booksData : (booksData?.books || [])).filter(b => b.availableCopies > 0);
        setBooks(availableBooks);
      } catch (error) {
        console.error(error);
      }
    };
    
    const timer = setTimeout(() => {
      fetchBooks();
    }, 300);
    return () => clearTimeout(timer);
  }, [bookSearch]);

  const handleIssue = async () => {
    if (!selectedMember || !selectedBook) return;
    
    setLoading(true);
    try {
      const res = await api.post('/transactions/issue', {
        userId: selectedMember._id || selectedMember.id,
        bookId: selectedBook._id || selectedBook.id
      });
      
      setSuccessResult({
        member: selectedMember.name,
        book: selectedBook.title,
        dueDate: res.data.data?.dueDate
      });
      
      // Reset selections
      setSelectedMember(null);
      setSelectedBook(null);
      setMemberSearch('');
      setBookSearch('');
      toast.success('Book issued successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to issue book');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Issue Book</h1>

      {successResult && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start">
          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
          <div>
            <h3 className="text-green-800 font-medium">Successfully Issued!</h3>
            <p className="text-green-700 text-sm mt-1">
              "{successResult.book}" has been issued to {successResult.member}.
            </p>
            <p className="text-green-700 font-medium text-sm mt-1">
              Due Date: {formatDate(successResult.dueDate)}
            </p>
            <button 
              onClick={() => setSuccessResult(null)}
              className="text-green-600 text-sm font-medium mt-2 hover:text-green-800"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Panel 1: Member Selection */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col h-[500px]">
          <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <User className="w-5 h-5 mr-2 text-indigo-600" /> Select Member
          </h2>
          
          <div className="relative mb-4">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="Search member by name..."
              value={memberSearch}
              onChange={(e) => {
                setMemberSearch(e.target.value);
                if (selectedMember) setSelectedMember(null);
              }}
            />
          </div>

          <div className="flex-1 overflow-y-auto border border-gray-100 rounded-md">
            {selectedMember ? (
              <div className="p-4 bg-indigo-50 h-full">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-indigo-900">{selectedMember.name}</h3>
                    <p className="text-sm text-indigo-700">{selectedMember.email}</p>
                    <p className="text-xs text-indigo-500 mt-1">ID: {selectedMember.memberId}</p>
                  </div>
                  <button 
                    onClick={() => {setSelectedMember(null); setMemberSearch('');}}
                    className="text-xs text-indigo-600 font-medium hover:text-indigo-800"
                  >
                    Change
                  </button>
                </div>
                <div className="mt-6 space-y-3">
                  <div className="flex justify-between border-b border-indigo-100 pb-2">
                    <span className="text-sm text-indigo-700">Active Loans:</span>
                    <span className="text-sm font-medium text-indigo-900">{selectedMember.activeLoansCount || 0}</span>
                  </div>
                  <div className="flex justify-between border-b border-indigo-100 pb-2">
                    <span className="text-sm text-indigo-700">Unpaid Fines:</span>
                    <span className="text-sm font-medium text-indigo-900">₹{selectedMember.unpaidFines || 0}</span>
                  </div>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {members.length > 0 ? (
                  members.map(member => (
                    <li 
                      key={member._id || member.id}
                      className="p-3 hover:bg-gray-50 cursor-pointer"
                      onClick={() => setSelectedMember(member)}
                    >
                      <p className="text-sm font-medium text-gray-900">{member.name}</p>
                      <p className="text-xs text-gray-500">{member.email}</p>
                    </li>
                  ))
                ) : memberSearch.length >= 2 ? (
                  <li className="p-4 text-center text-sm text-gray-500">No members found.</li>
                ) : (
                  <li className="p-4 text-center text-sm text-gray-500">Type to search for a member.</li>
                )}
              </ul>
            )}
          </div>
        </div>

        {/* Panel 2: Book Selection */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col h-[500px]">
          <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Book className="w-5 h-5 mr-2 text-indigo-600" /> Select Book
          </h2>
          
          <div className="relative mb-4">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="Search book by title..."
              value={bookSearch}
              onChange={(e) => {
                setBookSearch(e.target.value);
                if (selectedBook) setSelectedBook(null);
              }}
            />
          </div>

          <div className="flex-1 overflow-y-auto border border-gray-100 rounded-md">
            {selectedBook ? (
              <div className="p-4 bg-indigo-50 h-full">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-indigo-900">{selectedBook.title}</h3>
                    <p className="text-sm text-indigo-700">by {selectedBook.author}</p>
                    <p className="text-xs text-indigo-500 mt-1">ISBN: {selectedBook.isbn}</p>
                  </div>
                  <button 
                    onClick={() => {setSelectedBook(null); setBookSearch('');}}
                    className="text-xs text-indigo-600 font-medium hover:text-indigo-800"
                  >
                    Change
                  </button>
                </div>
                <div className="mt-6 space-y-3">
                  <div className="flex justify-between border-b border-indigo-100 pb-2">
                    <span className="text-sm text-indigo-700">Category:</span>
                    <span className="text-sm font-medium text-indigo-900">{selectedBook.category}</span>
                  </div>
                  <div className="flex justify-between border-b border-indigo-100 pb-2">
                    <span className="text-sm text-indigo-700">Available Copies:</span>
                    <span className="text-sm font-medium text-indigo-900">{selectedBook.availableCopies}</span>
                  </div>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {books.length > 0 ? (
                  books.map(book => (
                    <li 
                      key={book._id || book.id}
                      className="p-3 hover:bg-gray-50 cursor-pointer flex justify-between items-center"
                      onClick={() => setSelectedBook(book)}
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900">{book.title}</p>
                        <p className="text-xs text-gray-500">{book.author}</p>
                      </div>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                        {book.availableCopies} avail
                      </span>
                    </li>
                  ))
                ) : bookSearch.length >= 2 ? (
                  <li className="p-4 text-center text-sm text-gray-500">No available books found matching search.</li>
                ) : (
                  <li className="p-4 text-center text-sm text-gray-500">Type to search for an available book.</li>
                )}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          size="lg" 
          disabled={!selectedMember || !selectedBook || loading}
          onClick={handleIssue}
          loading={loading}
        >
          Issue Book
        </Button>
      </div>
    </div>
  );
};

export default IssueBook;
