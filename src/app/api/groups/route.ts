import prisma from '@/lib/db';
import { auth } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const session = await auth.api.getSession({
        headers: request.headers,
    });

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const groups = await prisma.group.findMany({
        where: { userId: session.user.id },
    });
    return NextResponse.json(groups);
}

export async function POST(request: NextRequest) {
    const session = await auth.api.getSession({
        headers: request.headers,
    });

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const data = await request.json();
        const newGroup = await prisma.group.create({
            data: {
                ...data,
                userId: session.user.id,
            },
        });
        return NextResponse.json(newGroup, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to create group' },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    const session = await auth.api.getSession({
        headers: request.headers,
    });

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const data = await request.json();
        if (!data.id) {
            return NextResponse.json(
                { error: 'Group ID is required' },
                { status: 400 }
            );
        }
        const { id, ...updates } = data;

        // Ensure user owns the group
        const group = await prisma.group.findUnique({
            where: { id, userId: session.user.id },
        });

        if (!group) {
            return NextResponse.json({ error: 'Group not found' }, { status: 404 });
        }

        const updatedGroup = await prisma.group.update({
            where: { id },
            data: updates,
        });
        return NextResponse.json(updatedGroup);
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to update group' },
            { status: 500 }
        );
    }
}

export async function DELETE(request: NextRequest) {
    const session = await auth.api.getSession({
        headers: request.headers,
    });

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        if (!id) {
            return NextResponse.json(
                { error: 'Group ID is required' },
                { status: 400 }
            );
        }

        // Ensure user owns the group
        const group = await prisma.group.findUnique({
            where: { id, userId: session.user.id },
        });

        if (!group) {
            return NextResponse.json({ error: 'Group not found' }, { status: 404 });
        }

        await prisma.group.delete({ where: { id } });
        return NextResponse.json({ message: 'Group deleted' });
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to delete group' },
            { status: 500 }
        );
    }
}
