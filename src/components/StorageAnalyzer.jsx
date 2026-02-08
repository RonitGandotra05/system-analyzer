import React from 'react';
import { HardDrive } from 'lucide-react';

function StorageAnalyzer({ data, loading }) {
    if (loading || !data) {
        return (
            <>
                <div className="card-header">
                    <div className="card-icon cyan">
                        <HardDrive size={20} />
                    </div>
                    <span className="card-title">Storage</span>
                </div>
                <div className="loading-skeleton" style={{ height: 160, borderRadius: 80 }} />
            </>
        );
    }

    const usedPercent = data.usedPercent;
    const strokeDashoffset = 440 - (440 * usedPercent) / 100;

    // Find max category size for bar scaling
    const maxCategorySize = Math.max(...data.categories.map(c => c.size));

    return (
        <>
            <div className="card-header">
                <div className="card-icon cyan">
                    <HardDrive size={20} />
                </div>
                <span className="card-title">Storage</span>
            </div>

            <div className="circular-progress">
                <svg viewBox="0 0 160 160">
                    <circle className="bg" cx="80" cy="80" r="70" />
                    <circle
                        className="progress cyan"
                        cx="80"
                        cy="80"
                        r="70"
                        style={{ strokeDashoffset }}
                    />
                </svg>
                <div className="value">
                    <div className="number">{data.used.toFixed(0)}</div>
                    <div className="unit">GB of {data.total.toFixed(0)} GB</div>
                </div>
            </div>

            <div className="storage-categories">
                {data.categories.map((category, index) => (
                    <div className="category-item" key={index}>
                        <div
                            className="category-color"
                            style={{ backgroundColor: category.color }}
                        />
                        <div className="category-info">
                            <div className="category-name">{category.name}</div>
                            <div className="category-bar">
                                <div
                                    className="category-bar-fill"
                                    style={{
                                        width: `${(category.size / maxCategorySize) * 100}%`,
                                        backgroundColor: category.color
                                    }}
                                />
                            </div>
                        </div>
                        <div className="category-size">{category.size.toFixed(1)} GB</div>
                    </div>
                ))}
            </div>
        </>
    );
}

export default StorageAnalyzer;
