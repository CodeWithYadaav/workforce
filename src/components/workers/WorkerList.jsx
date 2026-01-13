import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useData } from '../../contexts/DataContext.jsx';
import Layout from '../layout/Layout.jsx';
import WorkerTile from './WorkerTile.jsx';
import { Plus, Users, Search, Building2, Filter } from 'lucide-react';

/**
 * Worker List Component
 * Displays all workers in a grid layout with search and filter
 */
const WorkerList = () => {
  const { companies, workers, attendance, advances, isLoading } = useData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const companyIdParam = searchParams.get('companyId');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, inactive
  const [companyFilter, setCompanyFilter] = useState(companyIdParam || 'all');

  // Filter workers
  const filteredWorkers = workers.filter((worker) => {
    const matchesSearch =
      worker.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      worker.phoneNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      worker.role?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || worker.status === statusFilter;

    const matchesCompany =
      companyFilter === 'all' || worker.companyId === companyFilter;

    return matchesSearch && matchesStatus && matchesCompany;
  });

  // Get company for each worker
  const getCompanyForWorker = (worker) => {
    return companies.find((c) => c.id === worker.companyId);
  };

  const handleAddWorker = () => {
    const url = companyFilter !== 'all' 
      ? `/workers/new?companyId=${companyFilter}`
      : '/workers/new';
    navigate(url);
  };

  useEffect(() => {
    if (companyIdParam) {
      setCompanyFilter(companyIdParam);
    }
  }, [companyIdParam]);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-text-secondary text-lg">Loading workers...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">Workers</h1>
            <p className="text-text-secondary">
              Manage your workforce and track their details
            </p>
          </div>
          <button
            onClick={handleAddWorker}
            className="bg-gradient-to-r from-primary-blue to-primary-blue-dark hover:from-primary-blue-dark hover:to-primary-blue text-white font-semibold py-3 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl flex items-center gap-2 min-h-[44px]"
          >
            <Plus className="w-5 h-5" />
            <span>Add Worker</span>
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search workers by name, phone, or role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none"
              />
            </div>

            {/* Company Filter */}
            <div className="flex items-center gap-2 relative z-10">
              <Building2 className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <div className="relative w-full md:w-auto min-w-[180px]">
                <select
                  value={companyFilter}
                  onChange={(e) => setCompanyFilter(e.target.value)}
                  className="w-full px-4 py-3 pr-10 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none min-h-[44px] appearance-none bg-white cursor-pointer"
                >
                  <option value="all">All Companies</option>
                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2 relative z-10">
              <Filter className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <div className="relative w-full md:w-auto min-w-[140px]">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-4 py-3 pr-10 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none min-h-[44px] appearance-none bg-white cursor-pointer"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Workers Grid */}
        {filteredWorkers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredWorkers.map((worker) => (
              <WorkerTile
                key={worker.id}
                worker={worker}
                company={getCompanyForWorker(worker)}
                attendance={attendance}
                advances={advances}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-12 text-center">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-text-primary mb-2">
              {searchQuery || companyFilter !== 'all' || statusFilter !== 'all'
                ? 'No workers found'
                : 'No workers yet'}
            </h3>
            <p className="text-text-secondary mb-6">
              {searchQuery || companyFilter !== 'all' || statusFilter !== 'all'
                ? 'Try adjusting your search or filter criteria'
                : 'Start by adding your first worker to begin tracking attendance and payments'}
            </p>
            {!searchQuery && companyFilter === 'all' && statusFilter === 'all' && (
              <button
                onClick={handleAddWorker}
                className="bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 px-6 rounded-lg transition-all inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Your First Worker
              </button>
            )}
          </div>
        )}

        {/* Stats Summary */}
        {workers.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-text-primary">{workers.length}</p>
                <p className="text-sm text-text-secondary">Total Workers</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-success-green">
                  {workers.filter((w) => w.status === 'active').length}
                </p>
                <p className="text-sm text-text-secondary">Active</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-500">
                  {workers.filter((w) => w.status === 'inactive').length}
                </p>
                <p className="text-sm text-text-secondary">Inactive</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-primary-blue">
                  {workers.filter((w) => w.role === 'Munshi').length}
                </p>
                <p className="text-sm text-text-secondary">Munshi</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default WorkerList;

