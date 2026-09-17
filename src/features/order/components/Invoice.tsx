import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/themes';
import type { Invoice as InvoiceType, InvoiceItem } from '@/hooks/useInvoiceGenerator';
import { extractRouteDetails } from '@/utils/invoice-template';

import QRCode from "react-native-qrcode-svg";

export type { InvoiceItem };

export interface InvoiceProps {
    invoice: InvoiceType;
}

const Divider = () => <View style={styles.divider} />;

const Row = ({
    label,
    value,
    bold = false,
}: {
    label: string;
    value: string;
    bold?: boolean;
}) => (
    <View style={styles.row}>
        <Text style={[styles.label, bold && styles.bold]}>{label}</Text>
        <Text style={[styles.value, bold && styles.bold]}>{value}</Text>
    </View>
);

const StatusBadge = ({ status = 'Paid' }: { status?: string }) => {
    const isPaid = status.toLowerCase() === 'paid';
    return (
        <View
            style={[
                styles.badge,
                { backgroundColor: isPaid ? theme.colors.primary[50] ?? theme.colors.background.secondary : theme.colors.background.secondary },
            ]}
        >
            <Text
                style={[
                    styles.badgeText,
                    { color: isPaid ? theme.colors.primary[500] : theme.colors.text.secondary },
                ]}
            >
                {status} {isPaid ? '✓' : ''}
            </Text>
        </View>
    );
};

const Invoice = memo(function Invoice({ invoice }: InvoiceProps) {
    const route = useMemo(() => extractRouteDetails(invoice), [invoice]);

    return (
        <View style={styles.container}>
            {/* Header */}
            <Text style={styles.brand}>HUNGRILLA</Text>
            <Text style={styles.subtitle}>Tax Invoice / Payment Receipt</Text>

            <Divider />

            {/* Invoice # + status */}
            <View style={styles.headerRow}>
                <Text style={styles.invoiceNo}>#{invoice.orderNumber}</Text>
                <StatusBadge status={invoice.paymentStatus} />
            </View>
            <Text style={styles.dateTime}>
                {invoice.date}
                {invoice.time ? `  •  ${invoice.time}` : ''}
            </Text>

            <Divider />

            {/* Restaurant & Customer Info */}
            {invoice.restaurant?.name ? (
                <View style={styles.partyContainer}>
                    <Text style={styles.sectionTitle}>FROM (RESTAURANT)</Text>
                    <Text style={styles.partyName}>{invoice.restaurant.name}</Text>
                    {invoice.restaurant.address ? (
                        <Text style={styles.partyMeta}>{invoice.restaurant.address}</Text>
                    ) : null}
                    <Divider />
                </View>
            ) : null}

            {/* Customer */}
            <View style={styles.partyContainer}>
                <Text style={styles.sectionTitle}>DELIVER TO (CUSTOMER)</Text>
                <Text style={styles.partyName}>{invoice?.customer?.name || "Customer"}</Text>
                {invoice?.customer?.phone ? (
                    <Text style={styles.partyMeta}>Phone: {invoice.customer.phone}</Text>
                ) : null}
                <Text style={styles.partyMeta}>
                    {typeof invoice?.customer?.address === "object"
                        ? (invoice.customer.address as any).addressLine || (invoice.customer.address as any).address || "Delivery Address"
                        : String(invoice?.customer?.address || "Delivery Address")}
                </Text>
            </View>

            {/* Delivery Distance / Route Section */}
            {route ? (
                <View style={styles.routeCard}>
                    <View style={styles.routeHeader}>
                        <Text style={styles.routeTitle}>DELIVERY DISTANCE</Text>
                        <View style={styles.pillContainer}>
                            <View style={styles.distanceBadge}>
                                <Text style={styles.distanceBadgeText}>{route.formattedDistance}</Text>
                            </View>
                            <View style={styles.durationBadge}>
                                <Text style={styles.durationBadgeText}>{route.formattedDuration}</Text>
                            </View>
                        </View>
                    </View>
                    <Text style={styles.routeSubtitle}>
                        Route distance between {invoice.restaurant?.name ?? 'Restaurant'} and delivery address
                    </Text>
                </View>
            ) : null}

            <Divider />

            {/* Items */}
            <View style={styles.tableHeader}>
                <Text style={[styles.tableHeading, styles.qty]}>QTY</Text>
                <Text style={[styles.tableHeading, styles.item]}>ITEM</Text>
                <Text style={[styles.tableHeading, styles.amount]}>PRICE</Text>
            </View>

            {(invoice.items || []).map((item, idx) => (
                <View key={item.id || `inv-item-${idx}`} style={styles.itemRow}>
                    <Text style={styles.qty}>{item.quantity ?? 1}</Text>
                    <Text style={styles.item}>{item.name || "Item"}</Text>
                    <Text style={styles.amount}>₹{Number(item.amount ?? 0).toFixed(2)}</Text>
                </View>
            ))}

            <Divider />

            {/* Totals */}
            <Row label="Subtotal" value={`₹${Number(invoice.subtotal ?? 0).toFixed(2)}`} />
            <Row label="Delivery" value={`₹${Number(invoice.deliveryCharge ?? 0).toFixed(2)}`} />
            <Row label="GST" value={`₹${Number(invoice.tax ?? 0).toFixed(2)}`} />

            <Divider />

            <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>TOTAL</Text>
                <Text style={styles.totalValue}>₹{Number(invoice.total ?? 0).toFixed(2)}</Text>
            </View>

            <Divider />

            {/* QR */}
            <View style={styles.qrSection}>
                <QRCode
                    value={`https://hungrilla.app/invoice/${invoice.id}`}
                    size={110}
                    color={theme.colors.text.primary}
                    backgroundColor="transparent"
                />
                <Text style={styles.qrCaption}>Scan to verify this invoice</Text>
            </View>

            <Divider />

            {/* Footer */}
            <Text style={styles.footerMeta}>GSTIN: {invoice.gstin}</Text>
            <Text style={styles.footerMeta}>FSSAI: {invoice.fssai}</Text>
            <Text style={styles.poweredBy}>Powered by Hungrilla</Text>
        </View>
    );
});

export default Invoice;

const styles = StyleSheet.create({
    container: {
        marginTop:theme.spacing[2],
        backgroundColor: theme.colors.background.primary,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: theme.colors.border.focus,
    },
    brand: {
        fontSize: 22,
        fontWeight: '700',
        textAlign: 'center',
        letterSpacing: 1,
        color: theme.colors.text.primary,
    },
    subtitle: {
        marginTop: 4,
        fontSize: 13,
        fontWeight: '500',
        textAlign: 'center',
        color: theme.colors.text.secondary,
    },
    divider: {
        borderBottomWidth: 1,
        borderStyle: 'dashed',
        borderColor: theme.colors.border.medium,
        marginVertical: 16,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    invoiceNo: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '700',
    },
    dateTime: {
        marginTop: 6,
        fontSize: 13,
        color: theme.colors.text.secondary,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.5,
        marginBottom: 8,
        color: theme.colors.text.secondary,
    },
    partyContainer: {
        marginBottom: 4,
    },
    partyName: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    partyMeta: {
        marginTop: 4,
        fontSize: 14,
        lineHeight: 20,
        color: theme.colors.text.secondary,
    },
    routeCard: {
        marginTop: 12,
        padding: 12,
        backgroundColor: theme.colors.background.secondary,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: theme.colors.border.medium,
    },
    routeHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    routeTitle: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.5,
        color: theme.colors.text.secondary,
    },
    pillContainer: {
        flexDirection: 'row',
        gap: 6,
        alignItems: 'center',
    },
    distanceBadge: {
        backgroundColor: theme.colors.primary[50] ?? '#fdeceb',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 999,
    },
    distanceBadgeText: {
        fontSize: 12,
        fontWeight: '700',
        color: theme.colors.primary[500] ?? '#e63946',
    },
    durationBadge: {
        backgroundColor: theme.colors.background.primary ?? '#ffffff',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: theme.colors.border.medium,
    },
    durationBadgeText: {
        fontSize: 11,
        fontWeight: '600',
        color: theme.colors.text.secondary,
    },
    routeSubtitle: {
        marginTop: 6,
        fontSize: 12,
        color: theme.colors.text.secondary,
        lineHeight: 16,
    },
    customerName: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    customerMeta: {
        marginTop: 4,
        fontSize: 14,
        lineHeight: 20,
        color: theme.colors.text.secondary,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    label: {
        flex: 1,
        fontSize: 14,
        color: theme.colors.text.secondary,
    },
    value: {
        flex: 1,
        fontSize: 14,
        textAlign: 'right',
        color: theme.colors.text.primary,
    },
    bold: {
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    tableHeader: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    tableHeading: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.5,
        color: theme.colors.text.secondary,
    },
    itemRow: {
        flexDirection: 'row',
        marginBottom: 10,
        alignItems: 'center',
    },
    qty: {
        width: 40,
        fontSize: 14,
        color: theme.colors.text.primary,
    },
    item: {
        flex: 1,
        fontSize: 14,
        color: theme.colors.text.primary,
    },
    amount: {
        width: 70,
        textAlign: 'right',
        fontSize: 14,
        color: theme.colors.text.primary,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    totalValue: {
        fontSize: 24,
        fontWeight: '800',
        color: theme.colors.primary[500],
    },
    qrSection: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    qrCaption: {
        marginTop: 10,
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.text.secondary,
    },
    footerMeta: {
        textAlign: 'center',
        fontSize: 12,
        marginTop: 4,
        color: theme.colors.text.secondary,
    },
    poweredBy: {
        marginTop: 10,
        textAlign: 'center',
        fontSize: 12,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
});