'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '~/components/ui/actions-controls/button/button';
import { BlockCode } from '~/components/ui/code-content/block-code/block-code';
import { Badge } from '~/components/ui/data-display/badge/badge';
import { DataTable, type DataTableFeatures } from '~/components/ui/data-display/data-table/data-table';
import { Typography } from '~/components/ui/foundations/typography/typography';
import { Page } from '~/components/ui/layout/page/page';
import { ENDPOINT_GROUPS } from './app/docs/api-endpoints';
import { EndpointDoc } from './app/docs/endpoint-doc';
import { MCP_TOOLS } from './app/mcp/mcp-tools';
import { Code, H2, Prose } from './app/share/doc-parts';
import { STATIC_TABLE } from './feature-mockups';

const date = (value: string) => new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value));

const BASE_URL = 'https://links.acme.com/api/v1';
const MCP_URL = 'https://mcp.acme.com/mcp';

const ENDPOINTS = ENDPOINT_GROUPS.flatMap(group => group.endpoints);

/** The API reference page, opened at its overview and first endpoints (the same data apps/web renders). */
export function ApiDocsPage() {
	return (
		<Page.Root className='min-h-full py-3 sm:py-3' size='md'>
			<Page.Header>
				<div>
					<Page.Title>API reference</Page.Title>
					<Page.Description>Everything an API key can do, one endpoint at a time.</Page.Description>
				</div>
			</Page.Header>
			<Page.Body className='gap-12'>
				<Page.Section className='border-t-0 pt-0'>
					<H2>Overview</H2>
					<Prose>
						<Typography.P>
							The shortly API is a JSON API over HTTPS. Create short links, read their click statistics, fetch and style their QR codes, protect them with a password and serve them from
							your own domain.
						</Typography.P>
						<Typography.P>
							Every endpoint lives under one base URL and acts on one organization. Your organization’s id is <Code>1</Code>.
						</Typography.P>
					</Prose>
					<BlockCode.Root code={`BASE_URL=${BASE_URL}\nORG_ID=1`} language='bash'>
						<BlockCode.Header>
							<span>Environment</span>
							<BlockCode.CopyButton />
						</BlockCode.Header>
						<BlockCode.Content />
					</BlockCode.Root>
				</Page.Section>
				<Page.Section>
					{ENDPOINTS.slice(0, 2).map(endpoint => (
						<EndpointDoc endpoint={endpoint} key={endpoint.id} />
					))}
				</Page.Section>
			</Page.Body>
		</Page.Root>
	);
}

interface ApiKeyRow {
	createdAt: string;
	expires?: string;
	lastUsed?: string;
	name: string;
	prefix: string;
	scope: 'read' | 'write';
}

const API_KEYS: ApiKeyRow[] = [
	{ createdAt: '2026-09-04T10:00:00Z', lastUsed: '2026-11-30T21:14:00Z', name: 'Website', prefix: 'usl_7Hq2xK9b', scope: 'write' },
	{ createdAt: '2026-10-11T15:22:00Z', expires: '2027-04-11T15:22:00Z', lastUsed: '2026-11-30T08:02:00Z', name: 'Analytics export', prefix: 'usl_c9Rm1fZa', scope: 'read' },
	{ createdAt: '2026-10-28T09:41:00Z', lastUsed: '2026-11-29T17:45:00Z', name: 'Zapier', prefix: 'usl_Lp4xQe0T', scope: 'write' },
	{ createdAt: '2026-11-15T12:03:00Z', expires: '2026-12-15T12:03:00Z', name: 'CI preview links', prefix: 'usl_V0aTn3Wd', scope: 'write' },
	{ createdAt: '2026-11-20T18:30:00Z', lastUsed: '2026-11-28T11:12:00Z', name: 'Looker Studio', prefix: 'usl_e2Nf8sYc', scope: 'read' },
];

/** The API Keys page: each key with its prefix, scope and when it was last used. */
export function ApiKeysPage() {
	const columns: ColumnDef<DataTableFeatures, ApiKeyRow>[] = [
		{ cell: ({ row }) => <span className='font-medium'>{row.original.name}</span>, header: 'Name', id: 'name', size: 150 },
		{ cell: ({ row }) => <code className='font-mono text-xs'>{row.original.prefix}…</code>, header: 'Key', id: 'prefix', size: 120 },
		{
			cell: ({ row }) => (
				<Badge variant={row.original.scope === 'write' ? 'warning' : 'default'}>
					<Badge.Text>{row.original.scope === 'write' ? 'Write' : 'Read'}</Badge.Text>
				</Badge>
			),
			header: 'Scope',
			id: 'scope',
			size: 80,
		},
		{ cell: ({ row }) => (row.original.lastUsed ? date(row.original.lastUsed) : 'Never'), header: 'Last used', id: 'lastUsed', size: 120 },
		{ cell: ({ row }) => (row.original.expires ? date(row.original.expires) : 'Never'), header: 'Expires', id: 'expires', size: 120 },
		{
			cell: () => (
				<div className='flex justify-end'>
					<Button aria-label='Revoke API key' size='icon' variant='ghost'>
						<Button.Icon icon={Trash2} />
					</Button>
				</div>
			),
			header: '',
			id: 'actions',
			size: 56,
		},
	];

	return (
		<Page.Root className='h-full py-3 sm:py-3' size='full'>
			<Page.Header>
				<div>
					<Page.Title>API Keys</Page.Title>
					<Page.Description>Keys to use the API from your own apps.</Page.Description>
				</div>
				<Page.Actions>
					<Button>
						<Button.Icon icon={Plus} />
						<Button.Text>Create API key</Button.Text>
					</Button>
				</Page.Actions>
			</Page.Header>
			<Page.Body>
				<DataTable className={STATIC_TABLE} columns={columns} data={API_KEYS} />
			</Page.Body>
		</Page.Root>
	);
}

/** The MCP page: the server URL, how to install it in an assistant and the first tools. */
export function McpPage() {
	return (
		<Page.Root className='min-h-full py-3 sm:py-3' size='md'>
			<Page.Header>
				<div>
					<Page.Title>MCP server</Page.Title>
					<Page.Description>Let an AI assistant work with your links.</Page.Description>
				</div>
			</Page.Header>
			<Page.Body className='gap-12'>
				<Page.Section className='border-t-0 pt-0'>
					<H2>Overview</H2>
					<Prose>
						<Typography.P>
							The Model Context Protocol (MCP) lets an assistant such as Claude Code, Claude or Cursor call tools on a server. shortly’s MCP server gives them the tools to list your
							organizations and links, create and delete links, group links into campaigns and compare their channels, read click statistics, fetch QR codes and manage custom domains, in
							plain conversation.
						</Typography.P>
					</Prose>
					<BlockCode.Root code={MCP_URL} language='bash'>
						<BlockCode.Header>
							<span>Server URL</span>
							<BlockCode.CopyButton />
						</BlockCode.Header>
						<BlockCode.Content />
					</BlockCode.Root>
				</Page.Section>
				<Page.Section>
					<H2>Install</H2>
					<Typography.H3 className='text-xl'>Claude Code</Typography.H3>
					<BlockCode.Root code={`claude mcp add --transport http shortly ${MCP_URL}\n\n# then, inside Claude Code:\n/mcp   # choose "shortly" and Authenticate`} language='bash'>
						<BlockCode.Header>
							<span>Terminal</span>
							<BlockCode.CopyButton />
						</BlockCode.Header>
						<BlockCode.Content />
					</BlockCode.Root>
					<Typography.H3 className='text-xl'>Cursor and clients with an mcp.json file</Typography.H3>
					<BlockCode.Root code={`{\n  "mcpServers": {\n    "shortly": {\n      "url": "${MCP_URL}"\n    }\n  }\n}`} language='json'>
						<BlockCode.Header>
							<span>mcp.json</span>
							<BlockCode.CopyButton />
						</BlockCode.Header>
						<BlockCode.Content />
					</BlockCode.Root>
				</Page.Section>
				<Page.Section className='gap-8'>
					<H2>Tools</H2>
					{MCP_TOOLS.slice(0, 4).map(tool => (
						<article className='flex flex-col gap-4 border-border border-t pt-8 first:border-t-0 first:pt-0' key={tool.name}>
							<div className='flex flex-col gap-2'>
								<div className='flex flex-wrap items-center gap-2'>
									<Typography.H3 className='text-xl'>
										<Code>{tool.name}</Code>
									</Typography.H3>
									<Badge variant={tool.write ? 'warning' : 'default'}>
										<Badge.Text>{tool.write ? 'write' : 'read'}</Badge.Text>
									</Badge>
								</div>
								<Typography.P className='max-w-prose text-muted-foreground'>{tool.description}</Typography.P>
							</div>
							<BlockCode.Root
								code={`${tool.name}(${tool.input.length === 0 ? '' : `{ ${tool.input.map(row => `${row.name}${row.required ? '' : '?'}: ${row.type}`).join(', ')} }`})\n// returns: ${tool.returns}`}
								language='typescript'
							>
								<BlockCode.Header>
									<span>Signature</span>
									<BlockCode.CopyButton />
								</BlockCode.Header>
								<BlockCode.Content />
							</BlockCode.Root>
						</article>
					))}
				</Page.Section>
			</Page.Body>
		</Page.Root>
	);
}
