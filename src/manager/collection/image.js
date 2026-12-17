export class CollectionImage {
    path = Date.now();
    active = false;
    note = '';
    sequence = 0;
    constructor(parent, arr = []) {
        this.parent = parent;
        if (arr) {
            if (arr.path) this.path = arr.path;
            if (arr.active) this.active = arr.active;
            if (arr.note) this.note = arr.note;
            if (arr.sequence) this.sequence = arr.sequence;
        }
        this.element = $('#image').children().clone();
        this.init();
    }
    init() {
        this.element.find('.active input').change(e => {
            this.active = $(e.target).prop('checked');
            this.parent.triggerChangeEvent();
        })
        this.element.find('.note textarea').change(e => {
            this.note = $(e.target).val();
            this.parent.triggerChangeEvent();
        })
        this.element.find('.open-note').click(e => {
            this.element.find('.note').toggle('show');
        })
        this.element.find('.delete').click(e => {
            this.parent.delete(this);
            this.remove();
        })
        this.element.find('.image-input').change(e => {
            this.element.find('.loading').show();
            this.parent.upload(this, e.target.files[0]).then(resp => {
                this.element.find('.loading').hide();
                if (resp.success) {
                    this.element.find('.thumb-image').attr('src', URL.createObjectURL(e.target.files[0]));
                } else {
                    alert(resp.error);
                }
            });
        })
        this.element.on('click', 'img', e => {
            this.parent.setActivatedImage(this);
            this.parent.imageModal.show();
            var src = $(e.currentTarget).attr('src');
            $('.image-editor')
            .pintura('loadImage', src)
            .then((res) => {
                console.log('Image loaded', res);
            });
        })
    }
    update() {
        let product = this.parent.page.getProduct();
        this.element.find('.active input').prop('checked', this.active);
        this.element.find('.note textarea').val(this.note);
        this.element.find('.thumb-image').attr('src', `../collection/images/${window.Calculation.getImageName(product.Product)}_${this.path}.jpg?time=` + new Date())
    }
    getElement() {
        return this.element;
    }
    remove() {
        this.element.remove();
    }
    getPath() {
        return this.path;
    }
    setPath(path) {
        this.path = path;
    }
    getData() {
        return {
            path: this.path,
            active: this.active,
            note: this.note,
            sequence: this.sequence,
        }
    }
    setSequence(sequence) {
        this.sequence = sequence;
    }

}