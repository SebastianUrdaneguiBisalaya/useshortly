'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '~/components/ui/actions-controls/button/button';
import { Badge } from '~/components/ui/data-display/badge/badge';
import { DataTable, type DataTableFeatures } from '~/components/ui/data-display/data-table/data-table';
import { Page } from '~/components/ui/layout/page/page';
import { QrCardMockup, QrImage } from './feature-mockups';

const dateTime = (value: string) => new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(value));

interface LinkRow {
	access: 'Public' | 'Private';
	background: string;
	campaign?: string;
	code: string;
	createdAt: string;
	expired?: boolean;
	expires?: string;
	foreground: string;
	maxClicks?: number;
	origin: string;
}

const LINKS: LinkRow[] = [
	{
		access: 'Public',
		background: '#ffffff',
		campaign: 'launch-week / newsletter',
		code: 'launch',
		createdAt: '2026-11-30T09:12:00Z',
		foreground: '#1d4ed8',
		origin: 'https://acme.com/blog/launch-week-2026',
	},
	{
		access: 'Private',
		background: '#fff7ed',
		code: 'q4-report',
		createdAt: '2026-11-28T16:40:00Z',
		expires: '2026-12-31T23:55:00Z',
		foreground: '#9a3412',
		origin: 'https://drive.acme.com/reports/q4-2026.pdf',
	},
	{
		access: 'Public',
		background: '#ffffff',
		campaign: 'black-friday / instagram',
		code: 'bf26',
		createdAt: '2026-11-21T08:00:00Z',
		foreground: '#000000',
		maxClicks: 500,
		origin: 'https://shop.acme.com/black-friday',
	},
	{ access: 'Public', background: '#f0fdf4', code: 'aB3xY9z', createdAt: '2026-11-18T12:30:00Z', foreground: '#166534', origin: 'https://docs.acme.com/getting-started/install' },
	{
		access: 'Public',
		background: '#ffffff',
		code: 'webinar',
		createdAt: '2026-08-30T11:15:00Z',
		expired: true,
		expires: '2026-09-30T18:00:00Z',
		foreground: '#000000',
		origin: 'https://events.acme.com/webinar-q3',
	},
];

/** The Links page: each link with its QR, campaign, access and limits. */
export function LinksPage() {
	const columns: ColumnDef<DataTableFeatures, LinkRow>[] = [
		{
			cell: ({ row }) => (
				<div className='w-fit overflow-hidden rounded-md ring-1 ring-border' style={{ backgroundColor: row.original.background }}>
					<div className='size-10'>
						<QrImage background={row.original.background} foreground={row.original.foreground} size={40} value={`https://go.acme.com/${row.original.code}`} />
					</div>
				</div>
			),
			header: '',
			id: 'qr',
			size: 72,
		},
		{
			cell: ({ row }) => (
				<div className='flex min-w-0 flex-col'>
					<span className='truncate font-medium text-foreground'>go.acme.com/{row.original.code}</span>
					<span className='truncate text-muted-foreground text-xs'>{row.original.origin}</span>
				</div>
			),
			header: 'Short link',
			id: 'shortUrl',
			size: 300,
		},
		{
			cell: ({ row }) =>
				row.original.campaign ? (
					<Badge variant='outline'>
						<Badge.Text>{row.original.campaign}</Badge.Text>
					</Badge>
				) : (
					<span className='text-muted-foreground'>No campaign assigned</span>
				),
			header: 'Campaign',
			id: 'campaign',
			size: 220,
		},
		{
			cell: ({ row }) => (
				<div className='flex flex-wrap gap-1'>
					<Badge variant={row.original.access === 'Private' ? 'warning' : 'outline'}>
						<Badge.Text>{row.original.access}</Badge.Text>
					</Badge>
					{row.original.expired && (
						<Badge variant='destructive'>
							<Badge.Text>Expired</Badge.Text>
						</Badge>
					)}
				</div>
			),
			header: 'Access',
			id: 'access',
			size: 160,
		},
		{ cell: ({ row }) => row.original.maxClicks ?? 'No limit', header: 'Click limit', id: 'clicks', size: 130 },
		{ cell: ({ row }) => (row.original.expires ? dateTime(row.original.expires) : 'Never'), header: 'Expires', id: 'expires', size: 180 },
		{ cell: ({ row }) => dateTime(row.original.createdAt), header: 'Created', id: 'createdAt', size: 180 },
		{
			cell: () => (
				<div className='flex justify-end'>
					<Button aria-label='Delete link' size='icon' variant='ghost'>
						<Button.Icon icon={Trash2} />
					</Button>
				</div>
			),
			header: '',
			id: 'actions',
			size: 64,
		},
	];

	return (
		<Page.Root className='h-full py-3 sm:py-3' size='full'>
			<Page.Header>
				<div>
					<Page.Title>Links</Page.Title>
					<Page.Description>Short links of this organization.</Page.Description>
				</div>
				<Page.Actions>
					<Button>
						<Button.Icon icon={Plus} />
						<Button.Text>Create link</Button.Text>
					</Button>
				</Page.Actions>
			</Page.Header>
			<Page.Body>
				<DataTable columns={columns} data={LINKS} />
			</Page.Body>
		</Page.Root>
	);
}

/** The QR Codes page: the gallery of every link's code with its own colors. */
export function QrCodesPage() {
	return (
		<Page.Root className='h-full py-3 sm:py-3' size='full'>
			<Page.Header>
				<div>
					<Page.Title>QR Codes</Page.Title>
					<Page.Description>The QR code of every link. Download it or style it with your colors and logo.</Page.Description>
				</div>
			</Page.Header>
			<Page.Body>
				<div className='grid grid-cols-2 gap-6 md:grid-cols-3'>
					{LINKS.slice(0, 3).map(link => (
						<QrCardMockup background={link.background} code={link.code} foreground={link.foreground} key={link.code} origin={link.origin} />
					))}
				</div>
			</Page.Body>
		</Page.Root>
	);
}
