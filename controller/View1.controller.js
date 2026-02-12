sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox"
], function (Controller, MessageToast, Fragment, MessageBox) {
    "use strict";

    return Controller.extend("naruto.smartlistcrud.controller.View1", {

        onInit: function () {
            this.oModel = this.getOwnerComponent().getModel();
            this._oSelectedContext = null;
        },

        onItemPress: function (oEvent) {
            this._oSelectedContext = oEvent.getSource().getBindingContext();
        },

        _getSelectedContext: function () {
            if (!this._oSelectedContext) {
                MessageToast.show("Please select a product");
                return null;
            }
            return this._oSelectedContext;
        },

        _openDialog: function (sFragmentName, oContext) {
            var that = this;

            var sDialogVar =
                sFragmentName === "CreateDialog" ? "_pCreateDialog" : "_pEditDialog";

            if (!this[sDialogVar]) {
                this[sDialogVar] = Fragment.load({
                    id: this.getView().getId(), 
                    name: "naruto.smartlistcrud.fragment." + sFragmentName,
                    controller: this
                }).then(function (oDialog) {
                    that.getView().addDependent(oDialog);
                    return oDialog;
                });
            }

            return this[sDialogVar].then(function (oDialog) {
                if (oContext) {
                    oDialog.setBindingContext(oContext);
                } else {
                    oDialog.unbindElement();
                }
                oDialog.open();
                return oDialog;
            });
        },

        onCreate: function () {
            this._openDialog("CreateDialog");
        },

        onCreateSave: function () {
            var oModel = this.getView().getModel();

            var sId = this.byId("createId").getValue();
            var sName = this.byId("createName").getValue();
            var sDesc = this.byId("createDesc").getValue();
            var sPrice = this.byId("createPrice").getValue();
            var sRating = this.byId("createRating").getValue();
            var sReleaseDate = this.byId("DP1").getDateValue();

            if (!sId || !sName || !sDesc || !sPrice || !sRating || !sReleaseDate) {
                MessageToast.show("Please fill all fields!");
                return;
            }

            var oNewProduct = {
                "ID": sId,
                "Name": sName,
                "Description": sDesc,
                "ReleaseDate": sReleaseDate,
                "Rating": sRating,
                "Price": sPrice
            };

            oModel.create("/Products", oNewProduct, {
                success: function () {
                    MessageToast.show("Product created successfully!");
                    oModel.refresh(true);
                },
                error: function () {
                    MessageToast.show("Error creating product!");
                }
            });

            this.byId("createDialog").close();
        },

        onUpdate: function () {
            var oContext = this._getSelectedContext();
            if (!oContext) return;

            this._openDialog("UpdateDialog", oContext).then(function (oDialog) {
                this._oEditDialog = oDialog;
            }.bind(this));
        },

        onEditSave: function () {
            var oModel = this.getView().getModel();
            var oDialog = this._oEditDialog;
            var oContext = oDialog.getBindingContext();
            var sPath = oContext.getPath();

            var sName = this.byId("editName").getValue();
            var sDesc = this.byId("editDesc").getValue();
            var sPrice = this.byId("editPrice").getValue();
            var sRating = this.byId("editRating").getValue();

            var oUpdatedData = {
                "Name": sName,
                "Description": sDesc,
                "Price": sPrice,
                "Rating": sRating
            };

            oModel.update(sPath, oUpdatedData, {
                success: function () {
                    MessageToast.show("Product updated successfully!");
                    oModel.refresh(true);
                },
                error: function () {
                    MessageToast.show("Error updating product!");
                }
            });

            oDialog.close();
        },

        onDelete: function () {
            var oContext = this._getSelectedContext();
            if (!oContext) return;

            var that = this;

            MessageBox.confirm("Are you sure you want to delete this product?", {
                onClose: function (sAction) {
                    if (sAction === "OK") {
                        that.oModel.remove(oContext.getPath(), {
                            success: function () {
                                MessageToast.show("Product Deleted");
                                that._oSelectedContext = null;
                            },
                            error: function () {
                                MessageToast.show("Delete Failed");
                            }
                        });
                    }
                }
            });
        },

        onDialogCancel: function (oEvent) {
            oEvent.getSource().getParent().close();
        }

    });
});
