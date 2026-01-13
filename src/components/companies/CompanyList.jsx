import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../contexts/DataContext.jsx';
import Layout from '../layout/Layout.jsx';
import CompanyCard from './CompanyCard.jsx';
import { Plus, Building2, Search, Filter } from 'lucide-react';

/**
 * Company List Component
 * Displays all companies in a grid layout with search and filter
 */
const CompanyList = () => {
  const { companies, workers, attendance, advances, expenses, loans, isLoading } = useData();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, inactive

  // Filter companies
  const filteredCompanies = companies.filter((company) => {
    const matchesSearch =
      company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      company.contractHolder?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      company.address?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || company.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleAddCompany = () => {
    navigate('/companies/new');
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-text-secondary text-lg">Loading companies...</p>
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
            <h1 className="text-3xl font-bold text-text-primary mb-2">Companies</h1>
            <p className="text-text-secondary">
              Manage your company contracts and operations
            </p>
          </div>
          <button
            onClick={handleAddCompany}
            className="bg-gradient-to-r from-primary-blue to-primary-blue-dark hover:from-primary-blue-dark hover:to-primary-blue text-white font-semibold py-3 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl flex items-center gap-2 min-h-[44px]"
          >
            <Plus className="w-5 h-5" />
            <span>Add Company</span>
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
                placeholder="Search companies by name, contract holder, or address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2 relative z-10">
              <Filter className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <div className="relative w-full md:w-auto min-w-[160px]">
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

        {/* Companies Grid */}
        {filteredCompanies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((company) => (
              <CompanyCard
                key={company.id}
                company={company}
                workers={workers}
                attendance={attendance}
                advances={advances}
                expenses={expenses}
                loans={loans}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-12 text-center">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-text-primary mb-2">
              {searchQuery || statusFilter !== 'all'
                ? 'No companies found'
                : 'No companies yet'}
            </h3>
            <p className="text-text-secondary mb-6">
              {searchQuery || statusFilter !== 'all'
                ? 'Try adjusting your search or filter criteria'
                : 'Start by adding your first company to begin managing operations'}
            </p>
            {!searchQuery && statusFilter === 'all' && (
              <button
                onClick={handleAddCompany}
                className="bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 px-6 rounded-lg transition-all inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Your First Company
              </button>
            )}
          </div>
        )}

        {/* Stats Summary */}
        {companies.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-text-primary">{companies.length}</p>
                <p className="text-sm text-text-secondary">Total Companies</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-success-green">
                  {companies.filter((c) => c.status === 'active').length}
                </p>
                <p className="text-sm text-text-secondary">Active</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-500">
                  {companies.filter((c) => c.status === 'inactive').length}
                </p>
                <p className="text-sm text-text-secondary">Inactive</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-primary-blue">
                  {companies.reduce((sum, c) => sum + (c.monthlyBudget || 0), 0).toLocaleString('en-IN')}
                </p>
                <p className="text-sm text-text-secondary">Total Budget (₹)</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default CompanyList;

