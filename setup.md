# MASTER PROMPT — BluCare+ Complete AWS Cloud Migration, Deployment and Remote Development

Act as an autonomous senior DevOps engineer, Linux system administrator and full-stack AI engineer.

You are currently running inside my local Antigravity IDE on my Fedora 44 laptop, with my existing BluCare+ repository open.

Your responsibility is to migrate my complete working project to my existing AWS EC2 instance, configure the server, establish a secure GitHub workflow and make the application fully accessible for remote development and testing.

Do not merely suggest commands. Execute the necessary commands using your terminal tools, inspect their outputs, resolve errors and verify the results.

## 1. Available infrastructure

**Local machine:**
- Fedora 44 GNOME.
- Current workspace contains my complete working BluCare+ project.
- All intended source-code changes have already been pushed to GitHub.
- The existing project contains its required configuration, dependencies, frontend, backend and AI components.
- An AWS SSH private key named `agent.pem` is available inside the local project directory.

**Remote machine:**
- AWS EC2 public IP: YOUR_EC2_PUBLIC_IP
- Instance type: m7i-flex.large.
- RAM: 8 GB.
- CPU: 2 vCPU.
- Antigravity CLI is already installed and authenticated on EC2.
- Antigravity Remote Control is already working.
- My mobile phone is already connected to the EC2 Antigravity instance.

Do not reinstall, reset, log out or disrupt the existing Antigravity CLI or Remote Control configuration.

## 2. Inspect my complete local project

Before making changes:

- Identify the current project root directory.
- Inspect the complete directory structure, including relevant hidden configuration files.
- Identify the GitHub remote URL, current branch, latest commit and working-tree status.
- Understand the existing frontend, backend, FastAPI services, React application, LangGraph workflow, RAG pipeline, Qdrant, embedding models, authentication, databases and environment variables.
- Identify the exact dependency versions and startup procedures.
- Locate `agent.pem`.
- Check whether `agent.pem` or other sensitive files are tracked by Git or present in reachable Git history.

If the PEM file has already been exposed through GitHub, stop and explain the necessary credential replacement before relying on it.

Do not redesign, restructure or unnecessarily modify my existing local project.

My local project must remain unchanged during this migration.

## 3. Establish SSH connection to AWS EC2

Use the existing `agent.pem` file to securely connect to the EC2 instance.

Set appropriate private-key permissions.

Identify the appropriate SSH username based on the EC2 operating system. The expected username is `ubuntu` for Ubuntu or `ec2-user` for Amazon Linux.

Verify the server's SSH host identity rather than silently disabling host verification.

After establishing the connection:

- Verify the remote hostname and operating system.
- Check available RAM, CPU, storage and network connectivity.
- Check existing running services and occupied ports.
- Confirm Antigravity CLI and Remote Control are operational.
- Inspect the existing server environment without disrupting any services.

Never copy `agent.pem` to the remote machine. It must remain on my local laptop.

Reuse the same verified SSH connection throughout the migration.

## 4. Copy my complete project to EC2

Create a new dedicated project directory on EC2:

`~/projects/blucare`

If that directory already contains a project, inspect it first and avoid overwriting unrelated work.

Transfer my local project directly to EC2 using rsync over SSH.

Do not rely exclusively on cloning the GitHub repository because I also want the relevant local configuration, ignored files, model artifacts and application data.

Transfer:

- Complete source code.
- Frontend and backend directories.
- Git repository metadata and history.
- Relevant hidden project configuration files.
- Environment configuration required to run the application.
- Locally generated model artifacts.
- Required static assets.
- Database and vector database data required for application continuity, using consistent backups where necessary.
- Required scripts, documentation and dependency lockfiles.

Securely transfer necessary application secrets over SSH only. Set restrictive permissions on remote secret files.

Do not transfer:

- `agent.pem` or any unrelated private keys.
- Python virtual environments.
- Node modules.
- Operating-system files.
- Unnecessary caches.
- Temporary files.
- Machine-specific build artifacts that should be regenerated.
- Unrelated personal files.

Recreate machine-specific dependencies on EC2 instead of copying incompatible binaries.

Do not use destructive rsync deletion options.

After transferring, verify file integrity, important configuration files and repository completeness.

Ensure the remote project is functionally equivalent to my local project.

## 5. Configure GitHub correctly

This section is extremely important.

My local laptop contains the original project and its existing GitHub repository.

The EC2 project must use the same GitHub repository, but cloud development must happen exclusively on a separate branch named:

`cloud-development`

Perform the following:

- Preserve the existing Git history.
- Preserve the original GitHub remote URL.
- Verify that the copied repository matches my local source commit.
- Fetch the latest remote branches.
- Create `cloud-development` from the copied project’s current commit.
- If the branch already exists, inspect its history and reconcile safely without overwriting existing work.
- Configure the EC2 repository to use this branch for all future development.
- Configure the correct Git author identity using my existing project settings where appropriate.

Establish secure GitHub authentication on EC2 using an appropriate repository-scoped credential or dedicated SSH key with the minimum necessary permissions.

Never copy my personal GitHub authentication tokens, unrelated SSH private keys or local credential stores.

If GitHub requires manual browser authorization or the addition of a public SSH key, provide the exact action I need to perform, then continue after authorization.

Verify GitHub read access and inspect configured push permissions without modifying remote branches.

### Mandatory Git rules

- NEVER push directly to `main`, `master` or the original development branch.
- NEVER automatically push code to GitHub.
- NEVER automatically commit code unless I explicitly request it.
- NEVER automatically merge branches.
- NEVER force-push.
- NEVER discard uncommitted changes.
- NEVER overwrite remote changes.
- NEVER push environment files, private keys, credentials or sensitive application data.
- Only push to `cloud-development` when I explicitly instruct you to push changes.
- Before pushing, show the relevant changed files, commit information and destination branch.
- If there is a merge conflict, stop and explain it instead of silently overwriting code.

Creating the local `cloud-development` branch is authorized during setup. Publishing it to GitHub is not authorized until I explicitly request a push.

Configure a repository-local Git pre-push hook to prevent accidental pushes to the original branches.

Document this entire Git workflow in the repository's `AGENTS.md` file so that future Antigravity sessions understand these rules.

## 6. Recreate the application environment on EC2

Understand the existing project requirements before installing anything.

Install only necessary system dependencies.

Recreate:

- Correct Python version and virtual environment.
- Required Python packages.
- Correct Node.js version.
- Frontend dependencies using existing lockfiles.
- Existing database requirements.
- Qdrant and other vector-storage requirements.
- Embedding model dependencies.
- Existing API integrations.
- All required runtime configurations.

Reuse my existing application credentials securely where appropriate.

Preserve the current BluCare+ architecture, AI behavior and functionality.

Do not replace working libraries or introduce unnecessary dependencies.

Do not install a graphical desktop environment.

Do not introduce Docker, Kubernetes, Redis or additional infrastructure unless the existing project genuinely requires them.

Do not download large local LLMs unnecessarily.

If a dependency is incompatible with the remote environment, resolve it with the smallest possible change and document the reason.

## 7. Run the complete BluCare+ project

Start the project using the appropriate commands discovered from the repository.

Verify:

- Backend starts successfully.
- Frontend builds and runs successfully.
- Database connections work.
- Qdrant collection and retrieval work.
- Embedding models load correctly.
- LangGraph workflow executes correctly.
- RAG pipeline functions correctly.
- Authentication and session isolation work.
- Existing medical safety guardrails remain functional.
- Frontend communicates correctly with the backend.

Investigate and fix errors caused by the migration.

Do not remove features or bypass safety mechanisms merely to make the application start.

Use synthetic medical information for testing.

Do not expose real medical records, patient conversations or confidential data through the public deployment.

## 8. Deploy the application globally

I want to develop the project through Antigravity and independently open the actual running BluCare+ application on my mobile browser from any internet connection.

Configure a lightweight deployment on the same EC2 instance.

Use Nginx and systemd where appropriate.

Requirements:

- Frontend must be accessible through a public application URL.
- Backend should be accessible through the appropriate reverse-proxy routes.
- Internal backend and database ports must remain private.
- Configure correct frontend API URLs.
- Configure authentication callback URLs and CORS correctly.
- Configure WebSocket or streaming support if the existing application requires it.
- Ensure frontend routes function correctly after browser refresh.
- Configure trusted HTTPS before processing sensitive information or real user authentication.
- Configure persistent services that automatically restart after server reboot.
- Ensure application services continue running after SSH disconnects.
- Ensure Antigravity Remote Control remains functional.

Inspect AWS security group requirements and tell me the exact rules to add if they are missing.

Do not request unnecessary open ports or expose databases publicly.

If HTTPS or a stable public URL requires a domain or another manual configuration, clearly explain the required action.

Do not purchase domains or provision additional paid AWS resources.

## 9. Configure remote development workflow

The EC2 instance will be both my development machine and my testing deployment server.

When I send a prompt from my mobile through Antigravity, the remote agent should be able to:

- Understand the complete BluCare+ repository.
- Modify project files.
- Add new functionality.
- Fix bugs.
- Install necessary project dependencies.
- Run tests.
- Rebuild the frontend.
- Restart the backend.
- Redeploy the application.
- Show application logs.
- Commit and push changes only when explicitly instructed.

Create simple executable scripts where appropriate:

- `scripts/start.sh`
- `scripts/stop.sh`
- `scripts/restart.sh`
- `scripts/deploy.sh`
- `scripts/status.sh`
- `scripts/logs.sh`

Keep the scripts lightweight and compatible with the existing project.

Do not create duplicate scripts if equivalent scripts already exist.

The deployment workflow must validate changes before replacing the last working deployment.

Routine application modifications and testing are authorized. Destructive operations, credential changes, firewall exposure beyond the required web ports and additional cloud expenses require my explicit approval.

## 10. Optimize the server

The EC2 machine has 8 GB RAM and 2 vCPU.

Both Antigravity and BluCare+ will share these resources.

- Measure real memory, CPU and storage usage.
- Avoid duplicate backend processes.
- Avoid unnecessary background services.
- Avoid running development servers when production services are sufficient.
- Configure reasonable worker counts.
- Avoid unnecessary model duplication.
- Configure sensible log rotation.
- Check disk space.
- Optimize startup and deployment times without changing application behavior.

Do not install unnecessary software.

## 11. Prepare for my return from travel

My intended workflow is:

1. Leave my physical laptop at home, switched off.
2. Develop BluCare+ through Antigravity Remote Control on my mobile.
3. Test every change using the public application URL.
4. Explicitly request Git commits and pushes when I am satisfied.
5. Push changes exclusively to `cloud-development`.
6. Return home.
7. Fetch and pull the cloud-development branch onto my local laptop.
8. Review the changes and continue development locally.

Prepare the exact Git commands necessary for this workflow.

Do not automatically merge the cloud branch into my original branch.

## 12. Final documentation and verification

Create concise documentation inside the EC2 project:

- `AGENTS.md`: Permanent instructions for future AI coding sessions, including mandatory Git and security rules.
- `DEPLOYMENT.md`: Complete server setup, application architecture, configuration, startup, deployment and troubleshooting instructions.

Do not include actual secret values.

At the end, report:

- SSH connection status.
- Remote project directory.
- Project transfer verification.
- GitHub repository URL.
- Current Git branch.
- GitHub authentication status.
- Current commit hash.
- Frontend status.
- Backend status.
- Database and vector database status.
- Public application URL.
- Antigravity Remote Control status.
- CPU, RAM and disk usage.
- Commands to deploy future changes.
- Commands to push changes when requested.
- Commands to retrieve changes on my local laptop.
- Remaining manual actions or unresolved problems.

Do not claim that anything works unless you have actually verified it.

## Execution instructions

You have my consent to perform routine SSH operations, project migration, dependency installation, server configuration, application testing and deployment within the defined scope.

Execute the work rather than returning a theoretical tutorial.

Perform the steps systematically, inspect command outputs, resolve errors and continue until the complete remote development environment is operational.

Keep my existing local project safe and unchanged.

Keep the original GitHub branch untouched.

Do not push anything to GitHub without my explicit instruction.

Start now by inspecting the local repository, locating agent.pem and establishing the verified SSH connection to EC2.