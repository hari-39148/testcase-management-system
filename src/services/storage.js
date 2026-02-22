
const STORAGE_KEY = 'tcd_projects';

export const getProjects = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
        const initial = [
            {
                id: 1,
                name: 'Calculator Tests',
                language: 'java',
                testCases: [
                    { id: 1, name: 'Simple Addition', input: '2 3', expectedOutput: '5' },
                    { id: 2, name: 'Negative Numbers', input: '-1 -1', expectedOutput: '-2' }
                ],
                description: 'Basic arithmetic operations',
                code: `public class Main {
    public static void main(String[] args) {
        // Read input and print output
        java.util.Scanner scanner = new java.util.Scanner(System.in);
        if (scanner.hasNext()) {
            int a = scanner.nextInt();
            int b = scanner.nextInt();
            System.out.println(a + b);
        }
    }
}`
            },
            {
                id: 2,
                name: 'String Utils',
                language: 'python',
                testCases: [],
                description: 'String manipulation helper functions',
                code: 'print("Hello Python")'
            }
        ];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
    }
    return JSON.parse(data);
};

export const saveProject = (project) => {
    const projects = getProjects();
    const newProjects = [...projects, project];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newProjects));
    return newProjects;
};

export const getProjectById = (id) => {
    const projects = getProjects();
    return projects.find(p => p.id === Number(id));
};

export const updateProject = (updatedProject) => {
    const projects = getProjects();
    const index = projects.findIndex(p => p.id === updatedProject.id);
    if (index !== -1) {
        projects[index] = updatedProject;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    }
};
