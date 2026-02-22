import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, Folder, MoreVertical, Edit, Trash2, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../context/ToastContext';

const TestSuites = () => {
    const { addToast } = useToast();
    const navigate = useNavigate();
    const [suites, setSuites] = useState([
        { id: 'TS-003', name: 'Login & Auth', description: 'Authentication related scenarios', testCaseCount: 8, status: 'Archived', lastRun: '1 week ago' },
        { id: 'TS-005', name: 'White Box Testing', description: 'White box module testing', testCaseCount: 3, status: 'Active', lastRun: 'Never', type: 'WhiteBox' },
    ]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [newSuite, setNewSuite] = useState({ name: '', description: '' });

    const handleCreateSuite = (e) => {
        e.preventDefault();
        const newId = `TS-00${suites.length + 1}`;
        setSuites([...suites, { ...newSuite, id: newId, testCaseCount: 0, status: 'Active', lastRun: 'Never' }]);
        setIsCreateModalOpen(false);
        setNewSuite({ name: '', description: '' });
        addToast({
            title: "Success",
            description: "Test Suite created successfully.",
            type: "success"
        });
    };

    const filteredSuites = suites.filter(suite =>
        suite.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Test Suites</h1>
                    <p className="text-muted-foreground">Group and organize test cases into execution suites.</p>
                </div>
                <Button onClick={() => setIsCreateModalOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Create Test Suite
                </Button>
            </div>

            <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search suites..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredSuites.map((suite) => (
                    <Card
                        key={suite.id}
                        className="group hover:border-primary/50 transition-colors cursor-pointer"
                        onClick={() => navigate(`/test-suites/${suite.id}`)}
                    >
                        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-primary/10 rounded-md text-primary">
                                    <Folder className="h-5 w-5" />
                                </div>
                                <div className="space-y-1">
                                    <CardTitle className="text-base font-semibold leading-none">{suite.name}</CardTitle>
                                    <p className="text-xs text-muted-foreground">{suite.id}</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="py-2 text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
                                {suite.description}
                            </div>
                            <div className="flex items-center justify-between mt-4 pt-4 border-t">
                                <div className="flex items-center gap-2 text-sm">
                                    <Badge variant="secondary">{suite.testCaseCount} Cases</Badge>
                                    <Badge variant={suite.status === 'Active' ? 'success' : 'secondary'}>{suite.status}</Badge>
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    Last run: {suite.lastRun}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Modal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                title="Create Test Suite"
            >
                <form onSubmit={handleCreateSuite} className="space-y-4 mt-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Suite Name</label>
                        <Input
                            required
                            placeholder="e.g. Regression v2.0"
                            value={newSuite.name}
                            onChange={(e) => setNewSuite({ ...newSuite, name: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Description</label>
                        <textarea
                            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="Enter suite description..."
                            value={newSuite.description}
                            onChange={(e) => setNewSuite({ ...newSuite, description: e.target.value })}
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
                        <Button type="submit">Create Suite</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default TestSuites;
